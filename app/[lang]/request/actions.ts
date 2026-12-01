"use server";

import { eq } from "drizzle-orm";

import { business } from "@/lib/business";
import { getDb } from "@/lib/db/client";
import { towRequests } from "@/lib/db/schema";
import { sendBusinessEmail } from "@/lib/email/send-email";
import { notifyCustomer } from "@/lib/tow-request/notify";
import type { BotSignals } from "@/lib/forms/result";
import { isOverAbuseLimit, isOverRateLimit, looksLikeBot } from "@/lib/forms/spam-guard";
import { isLocale } from "@/lib/i18n/config";
import { towRequestSchema, type TowRequest } from "@/lib/tow-request/schema";

interface TowRequestSubmission extends BotSignals {
  fields: unknown;
  locale: string;
}

/** What the request flow learns from the server. Never includes system details. */
export type TowRequestResult =
  | { ok: true; id: string; reference: number }
  | { ok: false; error: "invalid" | "rateLimited" | "unavailable" | "failed" };

export async function submitTowRequest(
  submission: TowRequestSubmission,
): Promise<TowRequestResult> {
  // Bots get a fake success so they learn nothing; the id leads to a not-found page.
  if (looksLikeBot(submission)) return { ok: true, id: crypto.randomUUID(), reference: 0 };

  const parsed = towRequestSchema.safeParse(submission.fields);
  if (!parsed.success) return { ok: false, error: "invalid" };
  // The flow only offers card when drivers take it.
  if (parsed.data.contact.payment === "card" && !business.cardOnSite) {
    return { ok: false, error: "invalid" };
  }

  if (
    (await isOverRateLimit("tow-request")) ||
    (await isOverAbuseLimit("tow-request", parsed.data.contact.email || undefined))
  ) {
    return { ok: false, error: "rateLimited" };
  }

  const db = getDb();
  if (!db) return { ok: false, error: "unavailable" };

  const request = parsed.data;
  const locale = isLocale(submission.locale) ? submission.locale : "unknown";
  const saved = { id: towRequests.id, reference: towRequests.reference, notifiedAt: towRequests.notifiedAt };

  try {
    const findFirst = async () =>
      (
        await db
          .select(saved)
          .from(towRequests)
          .where(eq(towRequests.idempotencyKey, request.idempotencyKey))
          .limit(1)
      )[0];

    // A repeated submit (double tap, retry after an error) finds the first request.
    // Looking first also keeps the database from using up a job number on every retry.
    const existing = await findFirst();
    const inserted = existing
      ? undefined
      : (
          await db
            .insert(towRequests)
            .values(toRow(request, locale))
            .onConflictDoNothing({ target: towRequests.idempotencyKey })
            .returning(saved)
        )[0];
    // Two taps at the same instant: the insert lost the race, so the first request is there now.
    const row = existing ?? inserted ?? (await findFirst());
    if (!row) return { ok: false, error: "failed" };

    // The request is saved and shows up in the staff console (with a count and an
    // alert), so a failed email must not tell the customer it did not go through.
    if (!row.notifiedAt) {
      try {
        const status = await sendBusinessEmail({
          subject: `Tow request #${row.reference}: ${request.details.situation}, ${request.pickup.address}`,
          replyTo: request.contact.email || undefined,
          text: alertText(request, row.reference, locale),
        });
        if (status === "sent") {
          await db.update(towRequests).set({ notifiedAt: new Date() }).where(eq(towRequests.id, row.id));
        } else {
          // Left unmarked, so the next submit of this request tries the alert again.
          console.error(`Tow request #${row.reference} was saved but the business email was not sent (${status}).`);
        }
      } catch (cause) {
        console.error(`Tow request #${row.reference} was saved but alerting the business failed:`, cause);
      }
    }

    // The customer's confirmation goes out once, when the request is first saved.
    if (inserted) {
      try {
        await notifyCustomer({
          id: row.id,
          reference: row.reference,
          locale,
          customerEmail: request.contact.email || null,
          status: "new",
        });
      } catch (cause) {
        console.error(`Tow request #${row.reference} was saved but the customer email failed:`, cause);
      }
    }

    return { ok: true, id: row.id, reference: row.reference };
  } catch (cause) {
    console.error("Saving the tow request failed:", cause);
    return { ok: false, error: "failed" };
  }
}

function toRow(
  { idempotencyKey, pickup, details, destination, contact }: TowRequest,
  locale: string,
): typeof towRequests.$inferInsert {
  return {
    idempotencyKey,
    locale,
    pickupAddress: pickup.address,
    pickupLat: pickup.position?.lat ?? null,
    pickupLng: pickup.position?.lng ?? null,
    pickupNote: pickup.note || null,
    situation: details.situation,
    vehicleType: details.vehicle,
    plate: details.plate || null,
    ...(destination.kind === "address"
      ? {
          destinationAddress: destination.address,
          destinationLat: destination.position?.lat ?? null,
          destinationLng: destination.position?.lng ?? null,
        }
      : {}),
    customerName: contact.name,
    customerPhone: contact.phone,
    customerEmail: contact.email || null,
    paymentMethod: contact.payment,
    notes: contact.notes || null,
  };
}

function mapLink(position: { lat: number; lng: number } | null): string {
  return position
    ? `https://maps.google.com/?q=${position.lat.toFixed(5)},${position.lng.toFixed(5)}`
    : "(no map position)";
}

/** Plain text, so visitor input can never inject HTML into the email. */
function alertText(
  { pickup, details, destination, contact }: TowRequest,
  reference: number,
  locale: string,
): string {
  return [
    `Tow request #${reference}. Call the customer back.`,
    "",
    `Name: ${contact.name}`,
    `Phone: ${contact.phone}`,
    `Email: ${contact.email || "-"}`,
    `Website language: ${locale}`,
    "",
    `Situation: ${details.situation}`,
    `Vehicle: ${details.vehicle}`,
    `Plate: ${details.plate || "-"}`,
    "",
    `Pickup: ${pickup.address}`,
    `Pickup map: ${mapLink(pickup.position)}`,
    `Pickup note: ${pickup.note || "-"}`,
    "",
    destination.kind === "address"
      ? `Destination: ${destination.address}\nDestination map: ${mapLink(destination.position)}`
      : "Destination: customer wants advice",
    "",
    `Payment on site: ${contact.payment}`,
    "",
    contact.notes || "(no notes)",
  ].join("\n");
}

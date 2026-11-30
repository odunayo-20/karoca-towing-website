"use server";

import { bookingSchema } from "@/lib/booking/schema";
import { sendBusinessEmail } from "@/lib/email/send-email";
import type { BotSignals, FormResult } from "@/lib/forms/result";
import { isOverRateLimit, looksLikeBot } from "@/lib/forms/spam-guard";
import { isLocale } from "@/lib/i18n/config";

interface BookingSubmission extends BotSignals {
  fields: unknown;
  locale: string;
}

export async function sendBookingRequest(
  submission: BookingSubmission,
): Promise<FormResult> {
  // Bots get a fake success so they learn nothing.
  if (looksLikeBot(submission)) return { ok: true };

  const parsed = bookingSchema.safeParse(submission.fields);
  if (!parsed.success) return { ok: false, error: "invalid" };

  if (await isOverRateLimit("booking")) {
    return { ok: false, error: "rateLimited" };
  }

  const { name, phone, email, vehicle, pickup, destination, date, notes } =
    parsed.data;
  const language = isLocale(submission.locale) ? submission.locale : "unknown";

  const status = await sendBusinessEmail({
    subject: `Transport booking for ${date} from ${name}`,
    replyTo: email || undefined,
    text: [
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Email: ${email || "-"}`,
      `Website language: ${language}`,
      "",
      `Vehicle: ${vehicle}`,
      `Pickup: ${pickup}`,
      `Destination: ${destination}`,
      `Preferred date: ${date}`,
      "",
      notes || "(no notes)",
    ].join("\n"),
  });

  return status === "sent" ? { ok: true } : { ok: false, error: status };
}

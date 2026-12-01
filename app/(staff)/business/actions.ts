"use server";

import { randomUUID } from "node:crypto";

import { and, eq, gte, inArray, isNotNull, isNull, lt } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import {
  databaseUnavailable,
  done,
  failed,
  notAllowed,
  type ActionResult,
} from "@/lib/admin/action-result";
import { zagrebLocalToDate, zagrebToday } from "@/lib/admin/format";
import { invoiceLabel } from "@/lib/admin/invoices";
import { jobFormSchema, type JobFormInput } from "@/lib/admin/job-schema";
import { actingUser, canEditJobs, canManageInvoices, isStaff } from "@/lib/auth/guard";
import { getDb } from "@/lib/db/client";
import { invoices, jobEvents, organisations, towRequests } from "@/lib/db/schema";
import { sendBusinessEmail } from "@/lib/email/send-email";
import { isRateLimitedDb } from "@/lib/rate-limit-db";
import { notifyCustomer } from "@/lib/tow-request/notify";

export type CreateJobResult = ActionResult;

/** Books a job for a caller: by staff taking a phone call, or by a business customer's team. */
export async function createJob(input: JobFormInput): Promise<CreateJobResult> {
  const user = await actingUser(canEditJobs);
  if (!user) return notAllowed;
  const db = getDb();
  if (!db) return databaseUnavailable;

  // Every booking can email a customer and the dispatch desk, so one login cannot book without limit.
  if (await isRateLimitedDb(`create-job:${user.id}`, { limit: 40, windowMs: 60 * 60 * 1000 })) {
    return failed("You have booked many jobs in the last hour. Wait a little, or call us.");
  }

  const parsed = jobFormSchema.safeParse(input);
  if (!parsed.success) return failed(parsed.error.issues[0]?.message ?? "Check the details.");
  const form = parsed.data;

  // Business users book only for their own company; staff may pick one.
  let organisationId = user.organisationId;
  if (isStaff(user) && form.organisationId) {
    if (!z.uuid().safeParse(form.organisationId).success) return failed("Choose a business customer from the list.");
    const [found] = await db
      .select({ id: organisations.id })
      .from(organisations)
      .where(eq(organisations.id, form.organisationId))
      .limit(1);
    if (!found) return failed("Choose a business customer from the list.");
    organisationId = found.id;
  }

  let scheduledFor: Date | null = null;
  if (form.scheduledFor) {
    scheduledFor = zagrebLocalToDate(form.scheduledFor);
    if (!scheduledFor) return failed("Check the date and time.");
  }

  const [job] = await db
    .insert(towRequests)
    .values({
      idempotencyKey: randomUUID(),
      locale: form.locale,
      pickupAddress: form.pickup.address,
      pickupLat: form.pickup.position?.lat ?? null,
      pickupLng: form.pickup.position?.lng ?? null,
      situation: form.situation,
      vehicleType: form.vehicle,
      plate: form.plate || null,
      destinationAddress: form.destination.address || null,
      destinationLat: form.destination.address ? (form.destination.position?.lat ?? null) : null,
      destinationLng: form.destination.address ? (form.destination.position?.lng ?? null) : null,
      customerName: form.customerName,
      customerPhone: form.customerPhone,
      customerEmail: form.customerEmail ? form.customerEmail.toLowerCase() : null,
      paymentMethod: "cash",
      notes: form.notes || null,
      source: organisationId ? "business" : "phone",
      organisationId,
      claimReference: form.claimReference || null,
      costCentre: form.costCentre || null,
      scheduledFor,
      createdBy: user.id,
      notifiedAt: new Date(),
    })
    .returning({ id: towRequests.id, reference: towRequests.reference, locale: towRequests.locale, customerEmail: towRequests.customerEmail });

  await db.insert(jobEvents).values({
    jobId: job.id,
    userId: user.id,
    kind: "created",
    detail: `Created by ${user.name}${organisationId ? ` for ${user.organisationName ?? "a business customer"}` : " from a phone call"}`,
  });

  // Tell the customer, if we have their email, how to follow the job.
  if (job.customerEmail) {
    const result = await notifyCustomer({ ...job, status: "new" });
    await db.insert(jobEvents).values({
      jobId: job.id,
      userId: user.id,
      kind: "email",
      detail: result === "sent" ? "Emailed the customer a link to follow the job" : "The customer could not be emailed",
    });
  }

  // The dispatch desk is told about jobs booked by business customers; staff made their own.
  if (!isStaff(user)) {
    await sendBusinessEmail({
      subject: `New job #${job.reference} from ${user.organisationName}`,
      text: [
        `${user.organisationName} booked job #${job.reference}.`,
        `Customer: ${form.customerName}, ${form.customerPhone}`,
        `Pickup: ${form.pickup.address}`,
        `Destination: ${form.destination.address || "-"}`,
        scheduledFor ? `Scheduled for: ${form.scheduledFor} (Zagreb time)` : "Dispatch now",
      ].join("\n"),
    });
  }

  revalidatePath("/admin", "layout");
  revalidatePath("/business/overview");
  redirect(isStaff(user) ? `/admin/jobs?job=${job.id}` : `/business/jobs/${job.id}`);
}

/** A business administrator disputes a line of an open invoice. */
export async function disputeJob(id: string, reason: string): Promise<ActionResult> {
  const user = await actingUser((candidate) => !isStaff(candidate) && candidate.role === "admin");
  if (!user) return notAllowed;
  const db = getDb();
  if (!db) return databaseUnavailable;
  const parsed = z
    .object({ id: z.uuid(), reason: z.string().trim().min(3, "Say what is wrong in a few words.").max(500) })
    .safeParse({ id, reason });
  if (!parsed.success) return failed(parsed.error.issues[0]?.message ?? "Check the details.");

  const [row] = await db
    .select({ job: towRequests, invoiceStatus: invoices.status })
    .from(towRequests)
    .innerJoin(invoices, eq(invoices.id, towRequests.invoiceId))
    .where(and(eq(towRequests.id, parsed.data.id), eq(towRequests.organisationId, user.organisationId!)))
    .limit(1);
  if (!row) return failed("Only jobs on an invoice can be disputed.");
  if (row.invoiceStatus === "paid") return failed("This invoice is already paid.");
  if (row.job.disputedAt) return failed("This job is already disputed.");

  await db
    .update(towRequests)
    .set({ disputedAt: new Date(), disputeReason: parsed.data.reason })
    .where(eq(towRequests.id, row.job.id));
  await db.insert(jobEvents).values({
    jobId: row.job.id,
    userId: user.id,
    kind: "dispute",
    detail: `Disputed: ${parsed.data.reason}`,
  });
  revalidatePath("/business/invoices");
  revalidatePath("/admin", "layout");
  revalidatePath(`/business/jobs/${row.job.id}`);
  return done;
}

/** Staff close a dispute once it is settled, so the job counts on the invoice again. */
export async function resolveDispute(id: string): Promise<ActionResult> {
  const user = await actingUser(canManageInvoices);
  if (!user) return notAllowed;
  const db = getDb();
  if (!db) return databaseUnavailable;
  if (!z.uuid().safeParse(id).success) return failed("This job was not found.");

  const settled = await db
    .update(towRequests)
    .set({ disputedAt: null, disputeReason: null })
    .where(and(eq(towRequests.id, id), isNotNull(towRequests.disputedAt)))
    .returning({ id: towRequests.id });
  if (settled.length === 0) return failed("This job has no dispute to settle.");
  await db.insert(jobEvents).values({ jobId: id, userId: user.id, kind: "dispute", detail: "Dispute settled" });
  revalidatePath("/business/invoices");
  revalidatePath("/admin", "layout");
  revalidatePath(`/business/jobs/${id}`);
  return done;
}

const invoiceInput = z
  .object({
    organisationId: z.uuid({ error: "Choose a business customer." }),
    periodStart: z.iso.date({ error: "Enter the first day of the period." }),
    periodEnd: z.iso.date({ error: "Enter the last day of the period." }),
    dueOn: z.iso.date({ error: "Enter the due date." }),
  })
  .refine((value) => value.periodStart <= value.periodEnd, { error: "The period ends before it starts." });

/** Staff bill an organisation's completed, priced and not yet invoiced jobs of a period. */
export async function createInvoice(input: z.input<typeof invoiceInput>): Promise<ActionResult> {
  const user = await actingUser(canManageInvoices);
  if (!user) return notAllowed;
  const db = getDb();
  if (!db) return databaseUnavailable;
  const parsed = invoiceInput.safeParse(input);
  if (!parsed.success) return failed(parsed.error.issues[0]?.message ?? "Check the details.");
  const { organisationId, periodStart, periodEnd, dueOn } = parsed.data;

  const from = zagrebLocalToDate(`${periodStart}T00:00`);
  const dayAfter = new Date(`${periodEnd}T12:00:00Z`);
  dayAfter.setUTCDate(dayAfter.getUTCDate() + 1);
  const until = zagrebLocalToDate(`${dayAfter.toISOString().slice(0, 10)}T00:00`);
  if (!from || !until) return failed("Check the dates.");

  const billable = await db
    .select({ id: towRequests.id })
    .from(towRequests)
    .where(
      and(
        eq(towRequests.organisationId, organisationId),
        eq(towRequests.status, "completed"),
        isNull(towRequests.invoiceId),
        isNotNull(towRequests.priceCents),
        gte(towRequests.completedAt, from),
        lt(towRequests.completedAt, until),
      ),
    );
  if (billable.length === 0) {
    return failed("No completed jobs with a price are waiting to be invoiced in this period.");
  }

  const [invoice] = await db
    .insert(invoices)
    .values({ organisationId, periodStart, periodEnd, dueOn })
    .returning({ id: invoices.id, number: invoices.number });
  const ids = billable.map((job) => job.id);
  // Only jobs that are still unbilled: two administrators (or a double click) cannot bill the same job twice.
  const taken = await db
    .update(towRequests)
    .set({ invoiceId: invoice.id })
    .where(and(inArray(towRequests.id, ids), isNull(towRequests.invoiceId), eq(towRequests.status, "completed")))
    .returning({ id: towRequests.id });
  if (taken.length !== ids.length) {
    // Somebody else billed some of these jobs first: undo, rather than leave a half-filled invoice.
    await db.update(towRequests).set({ invoiceId: null }).where(eq(towRequests.invoiceId, invoice.id));
    await db.delete(invoices).where(eq(invoices.id, invoice.id));
    return failed("These jobs were just invoiced by someone else. Check the list and try again.");
  }
  await db.insert(jobEvents).values(
    ids.map((jobId) => ({ jobId, userId: user.id, kind: "invoice", detail: `Added to invoice ${invoiceLabel(invoice.number)}` })),
  );
  revalidatePath("/business/invoices");
  revalidatePath("/admin", "layout");
  return done;
}

const paymentInput = z.object({
  id: z.uuid({ error: "This invoice was not found." }),
  paidOn: z.iso.date({ error: "Enter the day the payment arrived." }),
  reference: z.string().trim().max(120, "Keep the reference under 120 characters."),
});

/** Writes a line in the history of every job on an invoice. */
async function noteOnInvoiceJobs(db: NonNullable<ReturnType<typeof getDb>>, invoiceId: string, userId: string, detail: string) {
  const lines = await db.select({ id: towRequests.id }).from(towRequests).where(eq(towRequests.invoiceId, invoiceId));
  if (lines.length === 0) return;
  await db.insert(jobEvents).values(lines.map((line) => ({ jobId: line.id, userId, kind: "invoice", detail })));
}

/** Staff record that an invoice was paid, with the day it arrived and an optional bank reference. */
export async function markInvoicePaid(id: string, paidOn: string, reference: string): Promise<ActionResult> {
  const user = await actingUser(canManageInvoices);
  if (!user) return notAllowed;
  const db = getDb();
  if (!db) return databaseUnavailable;
  const parsed = paymentInput.safeParse({ id, paidOn, reference });
  if (!parsed.success) return failed(parsed.error.issues[0]?.message ?? "Check the details.");
  // A payment cannot have arrived tomorrow (one day of slack for time zones).
  if (parsed.data.paidOn > zagrebToday()) {
    return failed("The payment day cannot be in the future.");
  }

  const [invoice] = await db
    .update(invoices)
    .set({
      status: "paid",
      paidAt: new Date(),
      paidOn: parsed.data.paidOn,
      paidBy: user.id,
      paymentReference: parsed.data.reference || null,
    })
    .where(and(eq(invoices.id, parsed.data.id), eq(invoices.status, "open")))
    .returning({ id: invoices.id, number: invoices.number });
  if (!invoice) return failed("This invoice is already paid.");
  await noteOnInvoiceJobs(db, invoice.id, user.id, `Invoice ${invoiceLabel(invoice.number)} paid on ${parsed.data.paidOn}`);
  revalidatePath("/business/invoices");
  revalidatePath("/admin", "layout");
  return done;
}

/** Undoes a payment recorded by mistake. The undo is written into every job's history. */
export async function markInvoiceUnpaid(id: string): Promise<ActionResult> {
  const user = await actingUser(canManageInvoices);
  if (!user) return notAllowed;
  const db = getDb();
  if (!db) return databaseUnavailable;
  if (!z.uuid().safeParse(id).success) return failed("This invoice was not found.");

  const [invoice] = await db
    .update(invoices)
    .set({ status: "open", paidAt: null, paidOn: null, paidBy: null, paymentReference: null })
    .where(and(eq(invoices.id, id), eq(invoices.status, "paid")))
    .returning({ id: invoices.id, number: invoices.number });
  if (!invoice) return failed("This invoice is not marked paid.");
  await noteOnInvoiceJobs(db, invoice.id, user.id, `Payment of invoice ${invoiceLabel(invoice.number)} was undone`);
  revalidatePath("/business/invoices");
  revalidatePath("/admin", "layout");
  return done;
}

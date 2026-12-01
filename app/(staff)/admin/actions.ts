"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import {
  databaseUnavailable,
  done,
  failed,
  notAllowed,
  parsePrice,
  type ActionResult,
} from "@/lib/admin/action-result";
import { formatMoney } from "@/lib/admin/format";
import { jobStatuses, nextStatus, statusLabels, type JobStatus } from "@/lib/admin/options";
import { actingUser, canEditJobs, isStaff } from "@/lib/auth/guard";
import { getDb } from "@/lib/db/client";
import { drivers, jobEvents, towRequests } from "@/lib/db/schema";
import { isUuid } from "@/lib/uuid";
import { notifyCustomer } from "@/lib/tow-request/notify";

const jobId = z.uuid();

/** Staff who may change jobs: dispatchers and administrators, not viewers. */
const staffEditor = async () => actingUser((user) => isStaff(user) && canEditJobs(user));

const refresh = () => revalidatePath("/admin", "layout");

type Db = NonNullable<ReturnType<typeof getDb>>;
type Job = typeof towRequests.$inferSelect;

/** Emails the customer about the job's current status, and notes it in the history. */
async function emailCustomer(db: Db, id: string, userId: string) {
  const [job] = await db.select().from(towRequests).where(eq(towRequests.id, id)).limit(1);
  if (!job) return;
  const result = await notifyCustomer(job);
  if (result === "skipped") return;
  await db.insert(jobEvents).values({
    jobId: id,
    userId,
    kind: "email",
    detail: result === "sent" ? `Emailed the customer: ${statusLabels[job.status]}` : "The customer could not be emailed",
  });
}

/** One step forward. Fails if somebody else changed the job in the meantime. */
async function stepForward(db: Db, userId: string, job: Job): Promise<{ job: Job } | { error: string }> {
  const next = nextStatus[job.status];
  if (!next) return { error: "This job is already finished." };
  const now = new Date();
  const moved = await db
    .update(towRequests)
    .set({
      status: next,
      ...(next === "arrived" ? { arrivedAt: now } : {}),
      ...(next === "completed" ? { completedAt: now } : {}),
    })
    .where(and(eq(towRequests.id, job.id), eq(towRequests.status, job.status)))
    .returning({ id: towRequests.id });
  if (moved.length === 0) return { error: "Someone else just changed this job. Refreshed." };
  await db.insert(jobEvents).values({
    jobId: job.id,
    userId,
    kind: "status",
    detail: `${statusLabels[job.status]} → ${statusLabels[next]}`,
  });
  return { job: { ...job, status: next } };
}

/** Moves a job to its next step: assigned, on the way, arrived, complete. */
export async function advanceJob(id: string): Promise<ActionResult> {
  return moveJob(id, null);
}

/**
 * Moves a job forward one step, or several steps up to `target` (dragging a card
 * across columns). Every step is recorded; the customer is emailed once, about
 * the final status. Jobs never move backwards.
 */
export async function moveJob(id: string, target: JobStatus | null): Promise<ActionResult> {
  const user = await staffEditor();
  if (!user) return notAllowed;
  const db = getDb();
  if (!db) return databaseUnavailable;
  if (!jobId.safeParse(id).success) return failed("This job was not found.");

  const [found] = await db.select().from(towRequests).where(eq(towRequests.id, id)).limit(1);
  if (!found) return failed("This job was not found.");
  let job = found;
  const goal = target ?? nextStatus[job.status];
  if (!goal || job.status === "completed" || job.status === "cancelled") return failed("This job is already finished.");
  if (goal === "cancelled" || jobStatuses.indexOf(goal) <= jobStatuses.indexOf(job.status)) {
    return failed("A job can only move forward.");
  }

  while (job.status !== goal) {
    const result = await stepForward(db, user.id, job);
    if ("error" in result) {
      refresh();
      return failed(result.error);
    }
    job = result.job;
  }
  await emailCustomer(db, id, user.id);
  refresh();
  return done;
}

const cancelInput = z.object({ id: jobId, reason: z.string().trim().min(3, "Say why in a few words.").max(300) });

/** Cancels a job that is not finished. A reason is kept in the audit trail. */
export async function cancelJob(id: string, reason: string): Promise<ActionResult> {
  const user = await staffEditor();
  if (!user) return notAllowed;
  const db = getDb();
  if (!db) return databaseUnavailable;
  const parsed = cancelInput.safeParse({ id, reason });
  if (!parsed.success) return failed(parsed.error.issues[0]?.message ?? "Check the details.");

  const [job] = await db.select().from(towRequests).where(eq(towRequests.id, id)).limit(1);
  if (!job || job.status === "completed" || job.status === "cancelled") {
    return failed("This job is already finished.");
  }
  const cancelled = await db
    .update(towRequests)
    .set({ status: "cancelled", cancelledAt: new Date() })
    .where(and(eq(towRequests.id, id), eq(towRequests.status, job.status)))
    .returning({ id: towRequests.id });
  // Someone moved the job on in the meantime: say so, rather than log a cancellation that did not happen.
  if (cancelled.length === 0) {
    refresh();
    return failed("Someone else just changed this job. Refreshed.");
  }
  await db.insert(jobEvents).values({
    jobId: id,
    userId: user.id,
    kind: "status",
    detail: `Cancelled: ${parsed.data.reason}`,
  });
  await emailCustomer(db, id, user.id);
  refresh();
  return done;
}

const detailsInput = z.object({
  id: jobId,
  price: z.string().max(12),
  /** A driver's id, "" for nobody, or "keep" to leave a name typed before drivers existed. */
  driverId: z.string().max(40),
  reason: z.string().trim().max(300),
});

/** Sets the agreed price and the driver. Changing a price that was set needs a reason. */
export async function saveJobDetails(input: z.input<typeof detailsInput>): Promise<ActionResult> {
  const user = await staffEditor();
  if (!user) return notAllowed;
  const db = getDb();
  if (!db) return databaseUnavailable;
  const parsed = detailsInput.safeParse(input);
  if (!parsed.success) return failed("Check the details.");

  const priceCents = parsePrice(parsed.data.price);
  if (priceCents === undefined) return failed("Enter the price in euro, for example 125 or 125.50.");

  const [job] = await db.select().from(towRequests).where(eq(towRequests.id, parsed.data.id)).limit(1);
  if (!job) return failed("This job was not found.");

  const priceChanged = priceCents !== job.priceCents;
  if (priceChanged && job.invoiceId) return failed("This job is on an invoice, so its price is locked.");
  if (priceChanged && job.priceCents !== null && parsed.data.reason.length < 3) {
    return failed("Say why the price changes. It is kept in the audit trail.");
  }
  let driverIdNext = job.driverId;
  let driverNameNext = job.driverName;
  if (parsed.data.driverId === "") {
    driverIdNext = null;
    driverNameNext = null;
  } else if (parsed.data.driverId !== "keep") {
    if (!isUuid(parsed.data.driverId)) return failed("Choose a driver from the list.");
    const [driver] = await db.select().from(drivers).where(eq(drivers.id, parsed.data.driverId)).limit(1);
    if (!driver) return failed("Choose a driver from the list.");
    if (!driver.active && driver.id !== job.driverId) return failed("This driver is turned off.");
    driverIdNext = driver.id;
    driverNameNext = driver.name;
  }
  const driverChanged = driverIdNext !== job.driverId || driverNameNext !== job.driverName;
  if (!priceChanged && !driverChanged) return done;

  await db
    .update(towRequests)
    .set({ priceCents, driverId: driverIdNext, driverName: driverNameNext })
    .where(eq(towRequests.id, job.id));

  const events: (typeof jobEvents.$inferInsert)[] = [];
  if (priceChanged) {
    const from = job.priceCents === null ? "no price" : formatMoney(job.priceCents);
    const to = priceCents === null ? "no price" : formatMoney(priceCents);
    events.push({
      jobId: job.id,
      userId: user.id,
      kind: "price",
      detail: `Price ${from} → ${to}${parsed.data.reason ? `. ${parsed.data.reason}` : ""}`,
    });
  }
  if (driverChanged) {
    events.push({
      jobId: job.id,
      userId: user.id,
      kind: "driver",
      detail: driverNameNext ? `Driver: ${driverNameNext}` : "Driver removed",
    });
  }
  await db.insert(jobEvents).values(events);
  refresh();
  return done;
}

const noteInput = z.object({ id: jobId, note: z.string().trim().min(1).max(500) });

/** Adds a note to the audit trail of a job. */
export async function addJobNote(id: string, note: string): Promise<ActionResult> {
  const user = await staffEditor();
  if (!user) return notAllowed;
  const db = getDb();
  if (!db) return databaseUnavailable;
  const parsed = noteInput.safeParse({ id, note });
  if (!parsed.success) return failed("Write a note first.");
  const [exists] = await db.select({ id: towRequests.id }).from(towRequests).where(eq(towRequests.id, parsed.data.id)).limit(1);
  if (!exists) return failed("This job was not found.");
  await db.insert(jobEvents).values({
    jobId: parsed.data.id,
    userId: user.id,
    kind: "note",
    detail: parsed.data.note,
  });
  refresh();
  return done;
}

/**
 * Deletes a job, for test requests and mistakes. Only an administrator may, only
 * while the job is new or cancelled, and never once it is on an invoice. The
 * job's history goes with it.
 */
export async function deleteJob(id: string): Promise<ActionResult> {
  const user = await actingUser((candidate) => isStaff(candidate) && candidate.role === "admin");
  if (!user) return notAllowed;
  const db = getDb();
  if (!db) return databaseUnavailable;
  if (!jobId.safeParse(id).success) return failed("This job was not found.");

  const [job] = await db.select().from(towRequests).where(eq(towRequests.id, id)).limit(1);
  if (!job) return failed("This job was not found.");
  if (job.status !== "new" && job.status !== "cancelled") {
    return failed("Only a new or cancelled job can be deleted. Cancel it first.");
  }
  if (job.invoiceId) return failed("This job is on an invoice, so it cannot be deleted.");

  await db.delete(towRequests).where(eq(towRequests.id, id));
  console.info(`Job #${job.reference} was deleted by ${user.email}.`);
  refresh();
  return done;
}

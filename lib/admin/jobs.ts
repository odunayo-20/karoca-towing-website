import "server-only";

import { and, desc, eq, gte, ilike, inArray, isNotNull, or, sql, type SQL } from "drizzle-orm";

import type { SessionUser } from "@/lib/auth/session";
import { isStaff } from "@/lib/auth/guard";
import { getDb } from "@/lib/db/client";
import { isUuid } from "@/lib/uuid";
import { jobEvents, organisations, towRequests, users } from "@/lib/db/schema";

import { currentTime, minutesBetween } from "./format";
import { activeStatuses, type JobStatus } from "./options";

export type Job = typeof towRequests.$inferSelect;

export type JobTab = "new" | "active" | "done";
export const jobTabs: readonly JobTab[] = ["new", "active", "done"];

const tabStatuses: Record<JobTab, readonly JobStatus[]> = {
  new: ["new"],
  active: activeStatuses,
  done: ["completed", "cancelled"],
};

/**
 * Which jobs a user may see: staff on the dispatch console see everything,
 * a business user only their own organisation's jobs.
 */
export function jobScope(user: SessionUser, staffBusinessOnly = false): SQL | undefined {
  if (!isStaff(user)) return eq(towRequests.organisationId, user.organisationId!);
  return staffBusinessOnly ? isNotNull(towRequests.organisationId) : undefined;
}

/** Search text matched against customer, phone, plate, address and the job number. */
function searchFilter(text: string): SQL | undefined {
  const term = text.trim().slice(0, 80);
  if (!term) return undefined;
  const like = `%${term.replace(/[%_\\]/g, "\\$&")}%`;
  return or(
    ilike(towRequests.customerName, like),
    ilike(towRequests.customerPhone, like),
    ilike(towRequests.pickupAddress, like),
    ilike(towRequests.plate, like),
    sql`${towRequests.reference}::text like ${like}`,
  );
}

export async function listJobs({
  scope,
  tab,
  search = "",
  limit = 100,
}: {
  scope: SQL | undefined;
  tab: JobTab;
  search?: string;
  limit?: number;
}): Promise<Job[]> {
  const db = getDb();
  if (!db) return [];
  return db
    .select()
    .from(towRequests)
    .where(and(scope, inArray(towRequests.status, [...tabStatuses[tab]]), searchFilter(search)))
    .orderBy(desc(towRequests.createdAt))
    .limit(limit);
}

/** How many jobs are in each tab, for the tab labels. */
export async function countJobsByTab(scope: SQL | undefined): Promise<Record<JobTab, number>> {
  const counts: Record<JobTab, number> = { new: 0, active: 0, done: 0 };
  const db = getDb();
  if (!db) return counts;
  const rows = await db
    .select({ status: towRequests.status, count: sql<number>`count(*)::int` })
    .from(towRequests)
    .where(scope)
    .groupBy(towRequests.status);
  for (const row of rows) {
    for (const tab of jobTabs) if (tabStatuses[tab].includes(row.status)) counts[tab] += row.count;
  }
  return counts;
}

export async function getJob(id: string, scope: SQL | undefined): Promise<Job | null> {
  const db = getDb();
  if (!db || !isUuid(id)) return null;
  const [job] = await db
    .select()
    .from(towRequests)
    .where(and(eq(towRequests.id, id), scope))
    .limit(1);
  return job ?? null;
}

export interface JobEventRow {
  id: string;
  kind: string;
  detail: string;
  createdAt: Date;
  userName: string | null;
}

/** What people outside our staff may read in a job's history. Internal notes, prices and driver changes stay private. */
const customerVisibleKinds = ["created", "status", "dispute", "invoice"];

/**
 * A job's history. For staff it is everything with author names; for a business
 * customer it is only the lines they should see, without staff names.
 */
export async function getJobEvents(jobId: string, viewer: "staff" | "customer" = "staff"): Promise<JobEventRow[]> {
  const db = getDb();
  if (!db) return [];
  const rows = await db
    .select({
      id: jobEvents.id,
      kind: jobEvents.kind,
      detail: jobEvents.detail,
      createdAt: jobEvents.createdAt,
      userName: users.name,
    })
    .from(jobEvents)
    .leftJoin(users, eq(users.id, jobEvents.userId))
    .where(
      and(
        eq(jobEvents.jobId, jobId),
        viewer === "customer" ? inArray(jobEvents.kind, customerVisibleKinds) : undefined,
      ),
    )
    .orderBy(desc(jobEvents.createdAt))
    .limit(50);
  return viewer === "customer" ? rows.map((row) => ({ ...row, userName: null })) : rows;
}

export async function listOrganisations() {
  const db = getDb();
  if (!db) return [];
  return db
    .select({
      id: organisations.id,
      name: organisations.name,
      targetArrivalMinutes: organisations.targetArrivalMinutes,
    })
    .from(organisations)
    .orderBy(organisations.name);
}

/** A job that has waited longer than the contract target and has not arrived. */
export function isLate(job: Job, targetMinutes: number | null, now: number = currentTime()) {
  if (targetMinutes === null) return false;
  if (job.status !== "new" && job.status !== "assigned" && job.status !== "en_route") return false;
  return minutesBetween(job.createdAt, now) > targetMinutes;
}

export interface OverviewStats {
  active: number;
  late: number;
  /** Average minutes from request to arrival this month, or null with no arrivals. */
  averageArrival: number | null;
  /** Share of this month's arrivals within the target, or null without a target or arrivals. */
  onTimeRate: number | null;
  spendCents: number;
  jobsThisMonth: number;
}

/** The start of the current month (the month as Zagreb sees it, begun at midnight UTC). */
function monthStart(now: number) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Zagreb", year: "numeric", month: "2-digit" })
    .format(new Date(now))
    .split("-");
  return new Date(`${parts[0]}-${parts[1]}-01T00:00:00Z`);
}

export async function overviewStats(
  scope: SQL | undefined,
  target: number | null,
): Promise<OverviewStats> {
  const stats: OverviewStats = {
    active: 0,
    late: 0,
    averageArrival: null,
    onTimeRate: null,
    spendCents: 0,
    jobsThisMonth: 0,
  };
  const db = getDb();
  if (!db) return stats;
  const now = currentTime();

  const open = await db
    .select()
    .from(towRequests)
    .where(and(scope, inArray(towRequests.status, ["new", ...activeStatuses])));
  stats.active = open.length;
  stats.late = open.filter((job) => isLate(job, target, now)).length;

  const month = await db
    .select()
    .from(towRequests)
    .where(and(scope, gte(towRequests.createdAt, monthStart(now))));
  stats.jobsThisMonth = month.length;
  stats.spendCents = month
    .filter((job) => job.status === "completed")
    .reduce((sum, job) => sum + (job.priceCents ?? 0), 0);

  const arrivals = month.flatMap((job) =>
    job.arrivedAt ? [(job.arrivedAt.getTime() - job.createdAt.getTime()) / 60000] : [],
  );
  if (arrivals.length > 0) {
    stats.averageArrival = Math.round(arrivals.reduce((a, b) => a + b, 0) / arrivals.length);
    if (target !== null) {
      stats.onTimeRate = Math.round((arrivals.filter((m) => m <= target).length / arrivals.length) * 100);
    }
  }
  return stats;
}

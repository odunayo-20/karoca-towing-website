import "server-only";

import { and, asc, desc, eq, gte, ilike, inArray, lt, or, sql, type SQL } from "drizzle-orm";

import { getDb } from "@/lib/db/client";
import { organisations, towRequests } from "@/lib/db/schema";
import { isUuid } from "@/lib/uuid";

import { zagrebLocalToDate } from "./format";
import { jobSources, jobStatuses, type JobSource, type JobStatus } from "./options";

export const pageSize = 25;

export const sortKeys = ["created", "status", "price"] as const;
export type SortKey = (typeof sortKeys)[number];

export interface JobFilters {
  statuses: JobStatus[];
  source: JobSource | null;
  organisationId: string | null;
  search: string;
  /** ISO dates, inclusive. */
  from: string | null;
  to: string | null;
  sort: SortKey;
  dir: "asc" | "desc";
  page: number;
}

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";
/** An ISO date that is also a real calendar day ("2026-99-99" and "2026-02-30" are rejected). */
const isoDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const parsed = new Date(`${value}T12:00:00Z`);
  return Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value ? null : value;
};

/** Reads the filters from the page's search params, ignoring anything invalid. */
export function readFilters(query: Record<string, string | string[] | undefined>): JobFilters {
  const statuses = [query.status ?? ""]
    .flat()
    .flatMap((value) => value.split(","))
    .filter((value): value is JobStatus => (jobStatuses as readonly string[]).includes(value));
  const source = first(query.source);
  const organisationId = first(query.org);
  return {
    statuses,
    source: (jobSources as readonly string[]).includes(source) ? (source as JobSource) : null,
    organisationId: isUuid(organisationId) ? organisationId : null,
    search: first(query.q).trim().slice(0, 80),
    from: isoDate(first(query.from)),
    to: isoDate(first(query.to)),
    sort: (sortKeys as readonly string[]).includes(first(query.sort)) ? (first(query.sort) as SortKey) : "created",
    dir: first(query.dir) === "asc" ? "asc" : "desc",
    // A page number is clamped so a huge value cannot overflow the offset.
    page: Math.min(10000, Math.max(1, Number.parseInt(first(query.page), 10) || 1)),
  };
}

function where(filters: JobFilters): SQL | undefined {
  const term = filters.search;
  const like = `%${term.replace(/[%_\\]/g, "\\$&")}%`;
  const from = filters.from ? zagrebLocalToDate(`${filters.from}T00:00`) : null;
  const until = filters.to
    ? zagrebLocalToDate(`${new Date(new Date(`${filters.to}T12:00:00Z`).getTime() + 86400000).toISOString().slice(0, 10)}T00:00`)
    : null;
  return and(
    filters.statuses.length > 0 ? inArray(towRequests.status, filters.statuses) : undefined,
    filters.source ? eq(towRequests.source, filters.source) : undefined,
    filters.organisationId ? eq(towRequests.organisationId, filters.organisationId) : undefined,
    from ? gte(towRequests.createdAt, from) : undefined,
    until ? lt(towRequests.createdAt, until) : undefined,
    term
      ? or(
          ilike(towRequests.customerName, like),
          ilike(towRequests.customerPhone, like),
          ilike(towRequests.pickupAddress, like),
          ilike(towRequests.plate, like),
          ilike(towRequests.claimReference, like),
          sql`${towRequests.reference}::text like ${like}`,
        )
      : undefined,
  );
}

export type JobTableRow = typeof towRequests.$inferSelect & { organisationName: string | null };

export async function queryJobs(filters: JobFilters): Promise<{ rows: JobTableRow[]; total: number }> {
  const db = getDb();
  if (!db) return { rows: [], total: 0 };
  const order = filters.dir === "asc" ? asc : desc;
  const column =
    filters.sort === "status" ? towRequests.status : filters.sort === "price" ? towRequests.priceCents : towRequests.createdAt;

  const [rows, [count]] = await Promise.all([
    db
      .select({ job: towRequests, organisationName: organisations.name })
      .from(towRequests)
      .leftJoin(organisations, eq(organisations.id, towRequests.organisationId))
      .where(where(filters))
      .orderBy(order(column), desc(towRequests.createdAt))
      .limit(pageSize)
      .offset((filters.page - 1) * pageSize),
    db.select({ n: sql<number>`count(*)::int` }).from(towRequests).where(where(filters)),
  ]);
  return { rows: rows.map(({ job, organisationName }) => ({ ...job, organisationName })), total: count.n };
}

/** The address of the jobs page with these filters, changed by `patch`. */
export function jobsHref(
  filters: JobFilters,
  patch: Partial<Record<"status" | "source" | "org" | "q" | "from" | "to" | "sort" | "dir" | "page" | "job", string | null>> = {},
) {
  const values: Record<string, string | null> = {
    status: filters.statuses.join(",") || null,
    source: filters.source,
    org: filters.organisationId,
    q: filters.search || null,
    from: filters.from,
    to: filters.to,
    sort: filters.sort === "created" ? null : filters.sort,
    dir: filters.dir === "desc" ? null : filters.dir,
    page: filters.page > 1 ? String(filters.page) : null,
    job: null,
    ...patch,
  };
  // Changing a filter starts again from the first page.
  if (!("page" in patch) && Object.keys(patch).some((key) => key !== "job")) values.page = null;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) if (value) params.set(key, value);
  const text = params.toString();
  return text ? `/admin/jobs?${text}` : "/admin/jobs";
}

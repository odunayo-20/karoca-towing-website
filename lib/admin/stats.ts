import "server-only";

import { and, desc, eq, gte, inArray, isNotNull, isNull, sql } from "drizzle-orm";
import { cache } from "react";

import { getDb } from "@/lib/db/client";
import {
  demoRequests,
  invoices,
  jobEvents,
  organisations,
  towRequests,
  users,
} from "@/lib/db/schema";

import { currentTime, zagrebLocalToDate } from "./format";
import { intlLocales, type Locale } from "./i18n/config";
import { activeStatuses } from "./options";

const DAY = 24 * 60 * 60 * 1000;

/** "2026-12-01": the calendar day in Zagreb of a moment. */
export const dayKey = (ms: number) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Zagreb" }).format(new Date(ms));

/** Midnight at the start of a Zagreb calendar day, from its "YYYY-MM-DD" key. */
export const startOfDay = (key: string) => zagrebLocalToDate(`${key}T00:00`) ?? new Date(`${key}T00:00:00Z`);

export interface DashboardData {
  /** Jobs per day for the last 14 days, oldest first. */
  daily: { day: string; label: string; count: number }[];
  today: number;
  yesterday: number;
  waiting: number;
  /** Minutes the oldest waiting job has waited, or null with none waiting. */
  longestWaitMinutes: number | null;
  active: number;
  /** Average minutes from request to arrival over 30 days, or null without arrivals. */
  averageArrival: number | null;
  revenueCents: number;
  lastMonthRevenueCents: number;
  openBalanceCents: number;
  openInvoices: number;
  bySituation: { situation: string; count: number }[];
  /** Jobs of the last 30 days by where they came from (website, phone, business). */
  bySource: { source: string; count: number }[];
  /** Jobs of the last 30 days by the language the customer used. */
  byLocale: { locale: string; count: number }[];
  /** Completed jobs with no price: they cannot be invoiced yet. */
  unpricedDone: number;
  disputed: number;
  newLeads: number;
  activity: { id: string; jobId: string; reference: number; kind: string; detail: string; at: Date; who: string | null }[];
}

const empty: DashboardData = {
  daily: [],
  today: 0,
  yesterday: 0,
  waiting: 0,
  longestWaitMinutes: null,
  active: 0,
  averageArrival: null,
  revenueCents: 0,
  lastMonthRevenueCents: 0,
  openBalanceCents: 0,
  openInvoices: 0,
  bySituation: [],
  bySource: [],
  byLocale: [],
  unpricedDone: 0,
  disputed: 0,
  newLeads: 0,
  activity: [],
};

export async function dashboardData(locale: Locale = "en"): Promise<DashboardData> {
  const db = getDb();
  if (!db) return empty;
  const now = currentTime();
  const todayKey = dayKey(now);
  const todayStart = startOfDay(todayKey);
  const yesterdayStart = startOfDay(dayKey(now - DAY));
  const month = `${todayKey.slice(0, 7)}-01`;
  const monthStart = startOfDay(month);
  const lastMonthStart = startOfDay(dayKey(monthStart.getTime() - DAY).slice(0, 7) + "-01");
  const fourteenAgo = startOfDay(dayKey(now - 13 * DAY));
  const thirtyAgo = new Date(now - 30 * DAY);
  const iso = (date: Date) => date.toISOString();

  const created = towRequests.createdAt;
  const day = sql<string>`to_char(${created} at time zone 'Europe/Zagreb', 'YYYY-MM-DD')`;

  const [dailyRows, [totals], situationRows, [balance], [unpriced], [disputed], [leads], activityRows, sourceRows, localeRows] =
    await Promise.all([
      db.select({ day, count: sql<number>`count(*)::int` }).from(towRequests).where(gte(created, fourteenAgo)).groupBy(day),
      db
        .select({
          today: sql<number>`count(*) filter (where ${created} >= ${iso(todayStart)}::timestamptz)::int`,
          yesterday: sql<number>`count(*) filter (where ${created} >= ${iso(yesterdayStart)}::timestamptz and ${created} < ${iso(todayStart)}::timestamptz)::int`,
          waiting: sql<number>`count(*) filter (where ${towRequests.status} = 'new')::int`,
          oldestWaiting: sql<Date | null>`min(${created}) filter (where ${towRequests.status} = 'new')`,
          active: sql<number>`count(*) filter (where ${inArray(towRequests.status, [...activeStatuses])})::int`,
          averageArrival: sql<number | null>`avg(extract(epoch from (${towRequests.arrivedAt} - ${created})) / 60) filter (where ${towRequests.arrivedAt} is not null and ${created} >= ${iso(thirtyAgo)}::timestamptz)`,
          revenue: sql<number>`coalesce(sum(${towRequests.priceCents}) filter (where ${towRequests.status} = 'completed' and ${towRequests.completedAt} >= ${iso(monthStart)}::timestamptz), 0)::int`,
          lastMonthRevenue: sql<number>`coalesce(sum(${towRequests.priceCents}) filter (where ${towRequests.status} = 'completed' and ${towRequests.completedAt} >= ${iso(lastMonthStart)}::timestamptz and ${towRequests.completedAt} < ${iso(monthStart)}::timestamptz), 0)::int`,
        })
        .from(towRequests),
      db
        .select({ situation: towRequests.situation, count: sql<number>`count(*)::int` })
        .from(towRequests)
        .where(gte(created, thirtyAgo))
        .groupBy(towRequests.situation)
        .orderBy(desc(sql`count(*)`)),
      db
        .select({
          cents: sql<number>`coalesce(sum(${towRequests.priceCents}), 0)::int`,
          invoices: sql<number>`count(distinct ${invoices.id})::int`,
        })
        .from(towRequests)
        .innerJoin(invoices, eq(invoices.id, towRequests.invoiceId))
        .where(and(eq(invoices.status, "open"), isNull(towRequests.disputedAt))),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(towRequests)
        .where(and(eq(towRequests.status, "completed"), isNull(towRequests.priceCents), isNull(towRequests.invoiceId), isNotNull(towRequests.organisationId))),
      db.select({ count: sql<number>`count(*)::int` }).from(towRequests).where(isNotNull(towRequests.disputedAt)),
      db.select({ count: sql<number>`count(*)::int` }).from(demoRequests).where(gte(demoRequests.createdAt, new Date(now - 7 * DAY))),
      db
        .select({
          id: jobEvents.id,
          jobId: jobEvents.jobId,
          reference: towRequests.reference,
          kind: jobEvents.kind,
          detail: jobEvents.detail,
          at: jobEvents.createdAt,
          who: users.name,
        })
        .from(jobEvents)
        .innerJoin(towRequests, eq(towRequests.id, jobEvents.jobId))
        .leftJoin(users, eq(users.id, jobEvents.userId))
        .orderBy(desc(jobEvents.createdAt))
        .limit(10),
      db
        .select({ source: towRequests.source, count: sql<number>`count(*)::int` })
        .from(towRequests)
        .where(gte(created, thirtyAgo))
        .groupBy(towRequests.source)
        .orderBy(desc(sql`count(*)`)),
      db
        .select({ locale: towRequests.locale, count: sql<number>`count(*)::int` })
        .from(towRequests)
        .where(gte(created, thirtyAgo))
        .groupBy(towRequests.locale)
        .orderBy(desc(sql`count(*)`)),
    ]);

  const counts = new Map(dailyRows.map((row) => [row.day, row.count]));
  const daily = Array.from({ length: 14 }, (_, index) => {
    const key = dayKey(now - (13 - index) * DAY);
    return {
      day: key,
      label: new Intl.DateTimeFormat(locale === "en" ? "en-GB" : intlLocales[locale], { day: "numeric", month: "short", timeZone: "Europe/Zagreb" }).format(
        new Date(`${key}T12:00:00Z`),
      ),
      count: counts.get(key) ?? 0,
    };
  });

  return {
    daily,
    today: totals.today,
    yesterday: totals.yesterday,
    waiting: totals.waiting,
    longestWaitMinutes: totals.oldestWaiting
      ? Math.round((now - new Date(totals.oldestWaiting).getTime()) / 60000)
      : null,
    active: totals.active,
    averageArrival: totals.averageArrival === null ? null : Math.round(Number(totals.averageArrival)),
    revenueCents: totals.revenue,
    lastMonthRevenueCents: totals.lastMonthRevenue,
    openBalanceCents: balance.cents,
    openInvoices: balance.invoices,
    bySituation: situationRows,
    bySource: sourceRows,
    byLocale: localeRows,
    unpricedDone: unpriced.count,
    disputed: disputed.count,
    newLeads: leads.count,
    activity: activityRows,
  };
}

export interface OrganisationRow {
  id: string;
  name: string;
  targetArrivalMinutes: number | null;
  address: string | null;
  taxId: string | null;
  users: number;
  jobs30d: number;
  openBalanceCents: number;
  createdAt: Date;
}

/** Business customers with how much they use us and what they owe. */
export async function organisationRows(): Promise<OrganisationRow[]> {
  const db = getDb();
  if (!db) return [];
  const since = new Date(currentTime() - 30 * DAY);
  const rows = await db
    .select({
      id: organisations.id,
      name: organisations.name,
      targetArrivalMinutes: organisations.targetArrivalMinutes,
      address: organisations.address,
      taxId: organisations.taxId,
      createdAt: organisations.createdAt,
      users: sql<number>`(select count(*)::int from users u where u.organisation_id = organisations.id)`,
      jobs30d: sql<number>`(select count(*)::int from tow_requests j where j.organisation_id = organisations.id and j.created_at >= ${since.toISOString()}::timestamptz)`,
      openBalanceCents: sql<number>`(select coalesce(sum(j.price_cents), 0)::int from tow_requests j inner join invoices i on i.id = j.invoice_id where j.organisation_id = organisations.id and i.status = 'open' and j.disputed_at is null)`,
    })
    .from(organisations)
    .orderBy(organisations.name);
  return rows;
}

/** Jobs nobody has taken yet, for the badge in the navigation. Counted once per request. */
export const waitingJobs = cache(async (): Promise<number> => {
  const db = getDb();
  if (!db) return 0;
  const [row] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(towRequests)
    .where(eq(towRequests.status, "new"));
  return row.n;
});

/** Website requests whose alert email to the business was not sent (email not set up, or it failed). */
export async function unnotifiedRequests(): Promise<number> {
  const db = getDb();
  if (!db) return 0;
  const [row] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(towRequests)
    .where(and(eq(towRequests.source, "website"), isNull(towRequests.notifiedAt)));
  return row.n;
}

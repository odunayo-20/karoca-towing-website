import "server-only";

import { and, eq, gte, sql } from "drizzle-orm";

import { requestSteps } from "@/components/request/request-steps";
import { getDb } from "@/lib/db/client";
import { analyticsEvents, organisations, towRequests } from "@/lib/db/schema";

import {
  arrivalHistogram,
  countBy,
  dailySeries,
  demandHeatmap,
  driverSummaries,
  summarisePeriod,
  type AnalyticsJob,
} from "./analytics-summary";
import { currentTime } from "./format";
import { dayKey, startOfDay } from "./stats";

const DAY = 24 * 60 * 60 * 1000;

export const analyticsRanges = [7, 30, 90] as const;
export type AnalyticsRange = (typeof analyticsRanges)[number];

export const isAnalyticsRange = (value: number): value is AnalyticsRange =>
  (analyticsRanges as readonly number[]).includes(value);

/** Jobs of a period are read as rows, so this keeps a runaway period from loading without end. */
const JOB_LIMIT = 20000;

/** What the public site recorded; null when events cannot be read (no table yet, or no database). */
export interface WebData {
  visitors: number;
  /** Visits (browser tabs) that reached each step of the request form. */
  steps: Record<string, number>;
  opened: number;
  sent: number;
  contacts: { kind: string; count: number }[];
  errors: { screen: string; count: number }[];
  vitals: { metric: string; p75: number; good: number; total: number }[];
  pages: { path: string; count: number }[];
  sources: { from: string; count: number }[];
}

export interface AnalyticsData {
  range: AnalyticsRange;
  days: { day: string; label: string; requests: number; completed: number }[];
  current: ReturnType<typeof summarisePeriod>;
  previous: ReturnType<typeof summarisePeriod>;
  histogram: ReturnType<typeof arrivalHistogram>;
  heatmap: number[][];
  bySituation: { value: string; count: number }[];
  bySource: { value: string; count: number }[];
  byLocale: { value: string; count: number }[];
  drivers: ReturnType<typeof driverSummaries>;
  /** Website jobs of the period that were completed: the last step of the funnel. */
  websiteCompleted: number;
  web: WebData | null;
}

/** The jobs and visits of the last `range` days, with the same number of days before them for comparison. */
export async function analyticsData(range: AnalyticsRange, locale: string): Promise<AnalyticsData | null> {
  const db = getDb();
  if (!db) return null;

  const now = currentTime();
  const dayKeys = Array.from({ length: range }, (_, index) => dayKey(now - (range - 1 - index) * DAY));
  const since = startOfDay(dayKeys[0]);
  const previousSince = startOfDay(dayKey(now - (2 * range - 1) * DAY));

  const [rows, web] = await Promise.all([
    db
      .select({
        createdAt: towRequests.createdAt,
        status: towRequests.status,
        source: towRequests.source,
        situation: towRequests.situation,
        locale: towRequests.locale,
        arrivedAt: towRequests.arrivedAt,
        scheduledFor: towRequests.scheduledFor,
        priceCents: towRequests.priceCents,
        driverName: towRequests.driverName,
        targetMinutes: organisations.targetArrivalMinutes,
      })
      .from(towRequests)
      .leftJoin(organisations, eq(organisations.id, towRequests.organisationId))
      .where(gte(towRequests.createdAt, previousSince))
      .limit(JOB_LIMIT),
    webData(since),
  ]);

  const jobs: AnalyticsJob[] = rows;
  const current = jobs.filter((job) => job.createdAt >= since);
  const previous = jobs.filter((job) => job.createdAt < since);
  const label = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", timeZone: "UTC" });
  const zagrebDay = (date: Date) => dayKey(date.getTime());

  return {
    range,
    days: dailySeries(current, dayKeys, zagrebDay).map((entry) => ({
      ...entry,
      label: label.format(new Date(`${entry.day}T12:00:00Z`)),
    })),
    current: summarisePeriod(current),
    previous: summarisePeriod(previous),
    histogram: arrivalHistogram(current),
    heatmap: demandHeatmap(current),
    bySituation: countBy(current, (job) => job.situation),
    bySource: countBy(current, (job) => job.source),
    byLocale: countBy(current, (job) => job.locale),
    drivers: driverSummaries(current),
    websiteCompleted: current.filter((job) => job.source === "website" && job.status === "completed").length,
    web,
  };
}

/** Distinct visits that recorded an event, optionally narrowed by one of its properties. */
const visits = (name: string, property?: { key: string; value: string }) =>
  sql<number>`count(distinct ${analyticsEvents.sessionId}) filter (where ${analyticsEvents.name} = ${name}${
    property ? sql` and ${analyticsEvents.props}->>${property.key} = ${property.value}` : sql``
  })::int`;

async function webData(since: Date): Promise<WebData | null> {
  const db = getDb();
  if (!db) return null;
  const e = analyticsEvents;
  const inRange = gte(e.createdAt, since);
  const prop = (key: string) => sql<string>`${e.props}->>${key}`;
  const total = sql<number>`count(*)::int`;

  try {
    const [[funnel], contacts, errors, vitals, pages, sources] = await Promise.all([
      db
        .select({
          visitors: visits("Page view"),
          opened: visits("Request opened"),
          sent: visits("Request sent"),
          ...Object.fromEntries(requestSteps.map((step) => [`step_${step}`, visits("Request step", { key: "step", value: step })])),
        })
        .from(e)
        .where(inRange),
      db.select({ kind: prop("kind"), count: total }).from(e).where(and(inRange, eq(e.name, "Contact tapped"))).groupBy(sql`1`),
      db.select({ screen: prop("screen"), count: total }).from(e).where(and(inRange, eq(e.name, "Error shown"))).groupBy(sql`1`),
      db
        .select({
          metric: prop("metric"),
          p75: sql<number>`percentile_cont(0.75) within group (order by (${e.props}->>'value')::numeric)::float`,
          good: sql<number>`count(*) filter (where ${e.props}->>'rating' = 'good')::int`,
          total,
        })
        .from(e)
        .where(and(inRange, eq(e.name, "Web vital"), sql`jsonb_typeof(${e.props}->'value') = 'number'`))
        .groupBy(sql`1`),
      db.select({ path: e.path, count: total }).from(e).where(and(inRange, eq(e.name, "Page view"))).groupBy(e.path).orderBy(sql`2 desc`).limit(8),
      db
        .select({ from: prop("from"), count: total })
        .from(e)
        .where(and(inRange, eq(e.name, "Page view"), sql`${e.props} ? 'from'`))
        .groupBy(sql`1`)
        .orderBy(sql`2 desc`)
        .limit(8),
    ]);

    const counts = funnel as Record<string, number>;
    return {
      visitors: counts.visitors,
      opened: counts.opened,
      sent: counts.sent,
      steps: Object.fromEntries(requestSteps.map((step) => [step, counts[`step_${step}`]])),
      contacts: contacts.filter((row) => row.kind).map((row) => ({ kind: row.kind, count: row.count })),
      errors: errors.filter((row) => row.screen).map((row) => ({ screen: row.screen, count: row.count })),
      vitals: vitals.filter((row) => row.metric),
      pages,
      sources: sources.filter((row) => row.from),
    };
  } catch (cause) {
    console.error("Reading analytics events failed (is the analytics_events migration applied?):", cause);
    return null;
  }
}

import type { JobSource, JobStatus } from "./options";

/** The columns of a job that the analytics page needs. */
export interface AnalyticsJob {
  createdAt: Date;
  status: JobStatus;
  source: JobSource;
  situation: string;
  locale: string;
  arrivedAt: Date | null;
  /** Jobs booked ahead are left out of arrival times: the wait was agreed. */
  scheduledFor: Date | null;
  priceCents: number | null;
  driverName: string | null;
  /** The contract target of the business that booked it, in minutes. */
  targetMinutes: number | null;
}

const MINUTE = 60 * 1000;

/** The middle value (the average of the two middle ones for an even count), or null with no values. */
export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

/** Minutes from request to arrival, or null when the job has no comparable arrival. */
export function arrivalMinutes(job: AnalyticsJob): number | null {
  if (!job.arrivedAt || job.scheduledFor) return null;
  const minutes = (job.arrivedAt.getTime() - job.createdAt.getTime()) / MINUTE;
  return minutes >= 0 ? minutes : null;
}

export interface PeriodSummary {
  requests: number;
  completed: number;
  cancelled: number;
  /** Completed out of all requests; cancelled and unfinished jobs stay in the base. Null with no requests. */
  completionRate: number | null;
  cancelRate: number | null;
  medianArrival: number | null;
  /** Jobs of businesses with a contract target that arrived, and how many were within it. */
  onTarget: { met: number; total: number };
  revenueCents: number;
}

export function summarisePeriod(jobs: AnalyticsJob[]): PeriodSummary {
  const completed = jobs.filter((job) => job.status === "completed");
  const cancelled = jobs.filter((job) => job.status === "cancelled").length;
  const targeted = jobs.flatMap((job) => {
    const minutes = arrivalMinutes(job);
    return job.targetMinutes !== null && minutes !== null ? [{ minutes, target: job.targetMinutes }] : [];
  });
  return {
    requests: jobs.length,
    completed: completed.length,
    cancelled,
    completionRate: jobs.length ? completed.length / jobs.length : null,
    cancelRate: jobs.length ? cancelled / jobs.length : null,
    medianArrival: median(jobs.flatMap((job) => arrivalMinutes(job) ?? [])),
    onTarget: { met: targeted.filter((job) => job.minutes <= job.target).length, total: targeted.length },
    revenueCents: completed.reduce((sum, job) => sum + (job.priceCents ?? 0), 0),
  };
}

/** Requests and completed jobs for each given day, by the day the request was made. */
export function dailySeries(jobs: AnalyticsJob[], days: string[], dayOf: (date: Date) => string) {
  const byDay = new Map(days.map((day) => [day, { requests: 0, completed: 0 }]));
  for (const job of jobs) {
    const entry = byDay.get(dayOf(job.createdAt));
    if (!entry) continue;
    entry.requests += 1;
    if (job.status === "completed") entry.completed += 1;
  }
  return days.map((day) => ({ day, ...byDay.get(day)! }));
}

/** Arrival times in steps of five minutes; the last bin holds everything from 55 minutes. */
export const arrivalBinSize = 5;
export const arrivalBinCount = 12;

export function arrivalHistogram(jobs: AnalyticsJob[]) {
  const bins = Array.from({ length: arrivalBinCount }, (_, index) => ({ from: index * arrivalBinSize, count: 0 }));
  for (const job of jobs) {
    const minutes = arrivalMinutes(job);
    if (minutes !== null) bins[Math.min(arrivalBinCount - 1, Math.floor(minutes / arrivalBinSize))].count += 1;
  }
  return bins;
}

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const zagrebClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Zagreb",
  weekday: "short",
  hour: "2-digit",
  hourCycle: "h23",
});

/** Requests by weekday (Monday first) and hour of the day, in Zagreb time. */
export function demandHeatmap(jobs: AnalyticsJob[]): number[][] {
  const grid = weekdays.map(() => Array.from({ length: 24 }, () => 0));
  for (const job of jobs) {
    const parts = zagrebClock.formatToParts(job.createdAt);
    const weekday = weekdays.indexOf(parts.find((part) => part.type === "weekday")?.value ?? "");
    const hour = Number(parts.find((part) => part.type === "hour")?.value);
    if (weekday >= 0 && hour >= 0 && hour < 24) grid[weekday][hour] += 1;
  }
  return grid;
}

export interface DriverSummary {
  name: string;
  jobs: number;
  completed: number;
  medianArrival: number | null;
}

/** One row per driver who took a job in the period, busiest first. */
export function driverSummaries(jobs: AnalyticsJob[]): DriverSummary[] {
  const byDriver = new Map<string, AnalyticsJob[]>();
  for (const job of jobs) {
    if (job.driverName) byDriver.set(job.driverName, [...(byDriver.get(job.driverName) ?? []), job]);
  }
  return [...byDriver]
    .map(([name, own]) => ({
      name,
      jobs: own.length,
      completed: own.filter((job) => job.status === "completed").length,
      medianArrival: median(own.flatMap((job) => arrivalMinutes(job) ?? [])),
    }))
    .sort((a, b) => b.jobs - a.jobs || a.name.localeCompare(b.name));
}

/** Counts per value, largest first. */
export function countBy<T>(items: T[], key: (item: T) => string) {
  const counts = new Map<string, number>();
  for (const item of items) counts.set(key(item), (counts.get(key(item)) ?? 0) + 1);
  return [...counts].map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count);
}

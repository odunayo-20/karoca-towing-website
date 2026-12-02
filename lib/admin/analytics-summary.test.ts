import { describe, expect, it } from "vitest";

import {
  arrivalHistogram,
  countBy,
  dailySeries,
  demandHeatmap,
  driverSummaries,
  median,
  summarisePeriod,
  type AnalyticsJob,
} from "./analytics-summary";

const at = (iso: string) => new Date(iso);

function job(overrides: Partial<AnalyticsJob> = {}): AnalyticsJob {
  return {
    createdAt: at("2026-11-02T10:00:00Z"),
    status: "completed",
    source: "website",
    situation: "wont_start",
    locale: "hr",
    arrivedAt: at("2026-11-02T10:20:00Z"),
    scheduledFor: null,
    priceCents: 10000,
    driverName: "Ivan",
    targetMinutes: null,
    ...overrides,
  };
}

describe("median", () => {
  it("is the middle value, not the average, so one long job does not skew it", () => {
    expect(median([10, 12, 95])).toBe(12);
    expect(median([10, 20])).toBe(15);
    expect(median([])).toBeNull();
  });
});

describe("summarisePeriod", () => {
  it("keeps cancelled and unfinished jobs in the completion base", () => {
    const summary = summarisePeriod([
      job(),
      job({ status: "cancelled", arrivedAt: null }),
      job({ status: "new", arrivedAt: null }),
      job(),
    ]);
    expect(summary).toMatchObject({ requests: 4, completed: 2, cancelled: 1, completionRate: 0.5, cancelRate: 0.25 });
  });

  it("ignores jobs booked ahead when timing arrivals", () => {
    const summary = summarisePeriod([
      job(),
      job({ scheduledFor: at("2026-11-02T18:00:00Z"), arrivedAt: at("2026-11-02T18:05:00Z") }),
    ]);
    expect(summary.medianArrival).toBe(20);
  });

  it("measures the target only on business jobs that have one and arrived", () => {
    const summary = summarisePeriod([
      job({ targetMinutes: 30 }),
      job({ targetMinutes: 15 }),
      job({ targetMinutes: null }),
      job({ targetMinutes: 30, arrivedAt: null, status: "new" }),
    ]);
    expect(summary.onTarget).toEqual({ met: 1, total: 2 });
  });

  it("adds up only completed jobs that have a price", () => {
    const summary = summarisePeriod([
      job({ priceCents: 5000 }),
      job({ priceCents: null }),
      job({ status: "cancelled", priceCents: 9999 }),
    ]);
    expect(summary.revenueCents).toBe(5000);
  });

  it("returns no rates for an empty period", () => {
    expect(summarisePeriod([])).toMatchObject({ requests: 0, completionRate: null, cancelRate: null, medianArrival: null });
  });
});

describe("charts", () => {
  it("counts requests and completed jobs on the day of the request", () => {
    const series = dailySeries(
      [job(), job({ status: "cancelled" })],
      ["2026-11-01", "2026-11-02"],
      (date) => date.toISOString().slice(0, 10),
    );
    expect(series).toEqual([
      { day: "2026-11-01", requests: 0, completed: 0 },
      { day: "2026-11-02", requests: 2, completed: 1 },
    ]);
  });

  it("puts everything from 55 minutes in the last bin", () => {
    const bins = arrivalHistogram([job(), job({ arrivedAt: at("2026-11-02T11:30:00Z") })]);
    expect(bins[4].count).toBe(1);
    expect(bins[11].count).toBe(1);
  });

  it("places a request on its weekday and hour in Zagreb time", () => {
    // Monday 2 November 2026 at 10:00 UTC is 11:00 in Zagreb.
    expect(demandHeatmap([job()])[0][11]).toBe(1);
  });

  it("ranks drivers by jobs taken", () => {
    const rows = driverSummaries([
      job({ driverName: "Ana" }),
      job({ driverName: "Ivan" }),
      job({ driverName: "Ivan", status: "cancelled" }),
      job({ driverName: null }),
    ]);
    expect(rows.map((row) => [row.name, row.jobs, row.completed])).toEqual([
      ["Ivan", 2, 1],
      ["Ana", 1, 1],
    ]);
  });

  it("counts by value, largest first", () => {
    expect(countBy(["a", "b", "b"], (value) => value)).toEqual([
      { value: "b", count: 2 },
      { value: "a", count: 1 },
    ]);
  });
});

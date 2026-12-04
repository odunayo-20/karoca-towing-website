import { describe, expect, it } from "vitest";

import { csvCell, formatMoney, minutesBetween, timeAgo, zagrebLocalToDate } from "./format";

describe("csvCell", () => {
  it("leaves plain text alone and writes empty for nothing", () => {
    expect(csvCell("Rijeka")).toBe("Rijeka");
    expect(csvCell(null)).toBe("");
    expect(csvCell(undefined)).toBe("");
    expect(csvCell(12.5)).toBe("12.5");
  });

  it("quotes commas, quotes and line breaks", () => {
    expect(csvCell("a,b")).toBe('"a,b"');
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
    expect(csvCell("two\nlines")).toBe('"two\nlines"');
  });

  it("stops a cell from being read as a spreadsheet formula", () => {
    for (const bad of ["=SUM(A1)", "+1", "-1", "@cmd", "\tx"]) {
      expect(csvCell(bad).startsWith("'") || csvCell(bad).startsWith('"\'')).toBe(true);
    }
  });
});

describe("zagrebLocalToDate", () => {
  it("reads winter time as one hour ahead of UTC", () => {
    expect(zagrebLocalToDate("2026-01-15T12:00")?.toISOString()).toBe("2026-01-15T11:00:00.000Z");
  });

  it("reads summer time as two hours ahead of UTC", () => {
    expect(zagrebLocalToDate("2026-07-15T12:00")?.toISOString()).toBe("2026-07-15T10:00:00.000Z");
  });

  it("handles a time just after midnight", () => {
    expect(zagrebLocalToDate("2026-12-01T00:00")?.toISOString()).toBe("2026-11-30T23:00:00.000Z");
  });

  it("rejects text that is not a date and time", () => {
    expect(zagrebLocalToDate("tomorrow")).toBeNull();
    expect(zagrebLocalToDate("2026-12-01")).toBeNull();
  });
});

describe("times and money", () => {
  const now = Date.UTC(2026, 11, 1, 12, 0, 0);

  it("counts whole minutes and never goes negative", () => {
    expect(minutesBetween(new Date(now - 5 * 60000), now)).toBe(5);
    expect(minutesBetween(new Date(now + 5 * 60000), now)).toBe(0);
  });

  it("says how long ago in the right unit", () => {
    expect(timeAgo(new Date(now - 20000), now)).toBe("just now");
    expect(timeAgo(new Date(now - 5 * 60000), now)).toBe("5 min ago");
    expect(timeAgo(new Date(now - 3 * 3600000), now)).toBe("3 h ago");
    expect(timeAgo(new Date(now - 2 * 86400000), now)).toBe("2 d ago");
  });

  it("writes euro amounts with a decimal comma", () => {
    expect(formatMoney(8550)).toContain("85,50");
    expect(formatMoney(0)).toContain("0,00");
  });
});

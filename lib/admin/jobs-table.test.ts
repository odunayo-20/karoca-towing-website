import { describe, expect, it } from "vitest";

import { isUuid } from "@/lib/uuid";

import { jobsHref, readFilters } from "./jobs-table";

describe("readFilters", () => {
  it("falls back to harmless defaults for an empty address", () => {
    expect(readFilters({})).toEqual({
      statuses: [],
      source: null,
      organisationId: null,
      search: "",
      from: null,
      to: null,
      sort: "created",
      dir: "desc",
      page: 1,
    });
  });

  it("keeps real values and drops invented ones", () => {
    const filters = readFilters({
      status: "new,assigned,bogus",
      source: "website",
      sort: "price",
      dir: "asc",
      from: "2026-12-01",
      to: "not-a-date",
    });
    expect(filters.statuses).toEqual(["new", "assigned"]);
    expect(filters.source).toBe("website");
    expect(filters.sort).toBe("price");
    expect(filters.dir).toBe("asc");
    expect(filters.from).toBe("2026-12-01");
    expect(filters.to).toBeNull();
    expect(readFilters({ source: "carrier-pigeon", sort: "drop table" }).source).toBeNull();
  });

  it("accepts a status given twice in the address", () => {
    expect(readFilters({ status: ["new", "completed"] }).statuses).toEqual(["new", "completed"]);
  });

  it("refuses an organisation id that is not a real UUID, even one made of dashes", () => {
    expect(readFilters({ org: "-".repeat(36) }).organisationId).toBeNull();
    expect(readFilters({ org: "3f1c1f4a-0000-4000-8000-000000000001" }).organisationId).toBe(
      "3f1c1f4a-0000-4000-8000-000000000001",
    );
  });

  it("keeps the page number inside a safe range", () => {
    expect(readFilters({ page: "0" }).page).toBe(1);
    expect(readFilters({ page: "-4" }).page).toBe(1);
    expect(readFilters({ page: "abc" }).page).toBe(1);
    expect(readFilters({ page: "99999999999999999999" }).page).toBe(10000);
  });

  it("cuts a very long search short", () => {
    expect(readFilters({ q: "x".repeat(500) }).search).toHaveLength(80);
  });
});

describe("jobsHref", () => {
  const base = readFilters({ status: "new", q: "ana" });

  it("keeps the filters and changes what is asked", () => {
    expect(jobsHref(base, { source: "phone" })).toBe("/admin/jobs?status=new&source=phone&q=ana");
  });

  it("goes back to the first page when a filter changes, but not when the page does", () => {
    const onPageThree = readFilters({ status: "new", page: "3" });
    expect(jobsHref(onPageThree, { source: "phone" })).not.toContain("page=");
    expect(jobsHref(onPageThree, { page: "4" })).toContain("page=4");
  });

  it("is the plain list address when nothing is set", () => {
    expect(jobsHref(readFilters({}))).toBe("/admin/jobs");
  });
});

describe("isUuid", () => {
  it("accepts real UUIDs only", () => {
    expect(isUuid("3f1c1f4a-0000-4000-8000-000000000001")).toBe(true);
    expect(isUuid("-".repeat(36))).toBe(false);
    expect(isUuid("")).toBe(false);
    expect(isUuid("1; drop table users")).toBe(false);
  });
});

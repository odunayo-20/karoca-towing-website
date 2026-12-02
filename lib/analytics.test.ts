import { beforeEach, describe, expect, it, vi } from "vitest";

const { track } = vi.hoisted(() => ({ track: vi.fn() }));
vi.mock("@vercel/analytics", () => ({ track }));

import { readEntry, rememberEntry, trackEvent } from "./analytics";

function fakeSessionStorage() {
  const store = new Map<string, string>();
  vi.stubGlobal("sessionStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
  });
}

beforeEach(() => {
  track.mockReset();
  vi.unstubAllGlobals();
});

describe("trackEvent", () => {
  it("passes the event name and its properties on", () => {
    trackEvent("Request step", { step: "details", language: "hr" });
    expect(track).toHaveBeenCalledWith("Request step", { step: "details", language: "hr" });
  });

  it("never lets an analytics failure break the page", () => {
    track.mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(() => trackEvent("Request sent")).not.toThrow();
  });
});

describe("request entry", () => {
  it("counts a visit as direct unless it began on the home page", () => {
    fakeSessionStorage();
    expect(readEntry()).toBe("direct");
    rememberEntry("home");
    expect(readEntry()).toBe("home");
  });

  it("falls back to direct when the browser blocks storage", () => {
    // No sessionStorage at all, as in a locked-down browser.
    expect(readEntry()).toBe("direct");
    expect(() => rememberEntry("home")).not.toThrow();
  });
});

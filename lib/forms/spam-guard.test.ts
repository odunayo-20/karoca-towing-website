import { beforeEach, describe, expect, it, vi } from "vitest";

const sent: Record<string, string> = {};

vi.mock("next/headers", () => ({
  headers: async () => ({ get: (name: string) => sent[name.toLowerCase()] ?? null }),
}));
vi.mock("@/lib/rate-limit-db", () => ({ isRateLimitedDb: vi.fn(async () => false) }));

import { clientIp, looksLikeBot } from "./spam-guard";

beforeEach(() => {
  for (const key of Object.keys(sent)) delete sent[key];
});

describe("clientIp", () => {
  it("prefers the platform's own header over anything the visitor could send", async () => {
    sent["x-vercel-forwarded-for"] = "203.0.113.7";
    sent["x-forwarded-for"] = "6.6.6.6, 203.0.113.7";
    expect(await clientIp()).toBe("203.0.113.7");
  });

  it("never trusts the first forwarded value, which the visitor can set", async () => {
    sent["x-forwarded-for"] = "6.6.6.6, 203.0.113.9";
    expect(await clientIp()).toBe("203.0.113.9");
  });

  it("falls back to a single shared key when nothing is known", async () => {
    expect(await clientIp()).toBe("unknown");
  });
});

describe("looksLikeBot", () => {
  it("flags a filled honeypot and a form sent too fast, and lets people through", () => {
    expect(looksLikeBot({ website: "http://spam", fillTimeMs: 20000 })).toBe(true);
    expect(looksLikeBot({ website: "", fillTimeMs: 500 })).toBe(true);
    expect(looksLikeBot({ website: "", fillTimeMs: 20000 })).toBe(false);
  });
});

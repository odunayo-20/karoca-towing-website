import { beforeEach, describe, expect, it, vi } from "vitest";

import { analyticsBody, cleanPath } from "./analytics-events";
import { readEntry, rememberEntry, trackEvent } from "./analytics";

function fakeBrowser(options: { hostname?: string; doNotTrack?: string } = {}) {
  const store = new Map<string, string>();
  const sendBeacon = vi.fn<(url: string, data: Blob) => boolean>(() => true);
  vi.stubGlobal("sessionStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
  });
  vi.stubGlobal("navigator", { sendBeacon, doNotTrack: options.doNotTrack ?? null });
  vi.stubGlobal("location", { hostname: options.hostname ?? "www.example.hr", pathname: "/hr/request" });
  vi.stubGlobal("document", { documentElement: { lang: "hr" } });
  return { sendBeacon };
}

async function sentBody(sendBeacon: ReturnType<typeof fakeBrowser>["sendBeacon"]) {
  const blob = sendBeacon.mock.calls[0][1] as Blob;
  return JSON.parse(await blob.text());
}

beforeEach(() => vi.unstubAllGlobals());

describe("trackEvent", () => {
  it("sends the event to our own server with the page, language and a tab number", async () => {
    const { sendBeacon } = fakeBrowser();
    trackEvent("Request step", { step: "details" });
    expect(sendBeacon).toHaveBeenCalledWith("/api/events", expect.any(Blob));
    expect(await sentBody(sendBeacon)).toMatchObject({
      name: "Request step",
      path: "/hr/request",
      locale: "hr",
      props: { step: "details" },
      sessionId: expect.stringMatching(/^[\w-]{8,40}$/),
    });
  });

  it("uses the same number for the whole tab", async () => {
    const { sendBeacon } = fakeBrowser();
    trackEvent("Request opened");
    trackEvent("Request sent");
    const first = await sentBody(sendBeacon);
    const second = JSON.parse(await (sendBeacon.mock.calls[1][1] as Blob).text());
    expect(second.sessionId).toBe(first.sessionId);
  });

  it("records nothing on localhost or when the visitor opted out", () => {
    const local = fakeBrowser({ hostname: "localhost" });
    trackEvent("Request sent");
    expect(local.sendBeacon).not.toHaveBeenCalled();

    const optedOut = fakeBrowser({ doNotTrack: "1" });
    trackEvent("Request sent");
    expect(optedOut.sendBeacon).not.toHaveBeenCalled();
  });

  it("never lets an analytics failure break the page", () => {
    const { sendBeacon } = fakeBrowser();
    sendBeacon.mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(() => trackEvent("Request sent")).not.toThrow();
  });
});

describe("request entry", () => {
  it("counts a visit as direct unless it began on the home page", () => {
    fakeBrowser();
    expect(readEntry()).toBe("direct");
    rememberEntry("home");
    expect(readEntry()).toBe("home");
  });

  it("falls back to direct when storage is blocked", () => {
    vi.stubGlobal("sessionStorage", {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    });
    expect(() => rememberEntry("home")).not.toThrow();
    expect(readEntry()).toBe("direct");
  });
});

describe("what the server accepts", () => {
  const valid = { name: "Request sent", sessionId: "3f2b9c1e-aaaa-bbbb-cccc-123456789012", path: "/hr/request" };

  it("removes the id of a private status page from the path", () => {
    expect(cleanPath("/hr/request/3f2b9c1e-1a2b-4c3d-8e4f-123456789012?x=1")).toBe("/hr/request/:id");
  });

  it("drops properties that are not on the list, so personal data cannot be stored", () => {
    const parsed = analyticsBody.parse({ ...valid, props: { step: "contact", phone: "+385911234567", name: "Ana" } });
    expect(parsed.props).toEqual({ step: "contact" });
  });

  it("rejects unknown events and malformed tab numbers", () => {
    expect(analyticsBody.safeParse({ ...valid, name: "Anything" }).success).toBe(false);
    expect(analyticsBody.safeParse({ ...valid, sessionId: "x" }).success).toBe(false);
    expect(analyticsBody.safeParse({ ...valid, path: "https://evil.example" }).success).toBe(false);
  });
});

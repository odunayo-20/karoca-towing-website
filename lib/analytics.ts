import type { AnalyticsEvent } from "@/lib/analytics-events";

/**
 * Events are sent to our own server (/api/events) and kept in our own database.
 * No cookies, no IP address and no third party: each browser tab gets a random
 * number that is gone when the tab closes. Properties describe the visit
 * (language, step, where the request started), never the person: no names,
 * phone numbers, emails or addresses may ever be passed here.
 */
export type { AnalyticsEvent };

type Properties = Record<string, string | number | boolean>;

const SESSION_KEY = "towSession";

/** A random number for this tab, or null when the browser does not allow storing one. */
function sessionId(): string | null {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return null;
  }
}

/** True when the visitor asked not to be measured (Do Not Track or Global Privacy Control). */
function optedOut(): boolean {
  const { doNotTrack, globalPrivacyControl } = navigator as Navigator & { globalPrivacyControl?: boolean };
  return doNotTrack === "1" || globalPrivacyControl === true;
}

/** Local development and browser tests are not visitors. */
const isLocal = () => ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);

/** Records an event. Analytics must never break the page, so any failure is ignored. */
export function trackEvent(name: AnalyticsEvent, properties?: Properties) {
  try {
    if (isLocal() || optedOut()) return;
    const id = sessionId();
    if (!id) return;
    const body = JSON.stringify({
      name,
      sessionId: id,
      path: location.pathname,
      locale: document.documentElement.lang.slice(0, 2).toLowerCase() || undefined,
      props: properties,
    });
    const sent = navigator.sendBeacon?.("/api/events", new Blob([body], { type: "application/json" }));
    if (!sent) void fetch("/api/events", { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(() => {});
  } catch {
    // Blocked or not available (for example an ad blocker): nothing to do.
  }
}

const ENTRY_KEY = "towEntry";

/** Where the request flow was opened from. */
export type RequestEntry = "home" | "direct";

/** Remembers, for this tab, that the visitor came from the home page form. */
export function rememberEntry(entry: RequestEntry) {
  try {
    sessionStorage.setItem(ENTRY_KEY, entry);
  } catch {
    // Storage blocked: the visit is counted as direct.
  }
}

/** Where this tab's request flow was opened from; "direct" when unknown. */
export function readEntry(): RequestEntry {
  try {
    return sessionStorage.getItem(ENTRY_KEY) === "home" ? "home" : "direct";
  } catch {
    return "direct";
  }
}

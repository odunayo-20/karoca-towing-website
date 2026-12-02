import { track } from "@vercel/analytics";

/**
 * Events recorded in Vercel Analytics, which uses no cookies and does not
 * identify visitors. Properties describe the visit (language, step, where the
 * request started), never the person: no names, phone numbers, emails or
 * addresses may ever be passed here.
 */
export type AnalyticsEvent =
  | "Home form continued"
  | "Request opened"
  | "Request step"
  | "Request sent"
  | "Request failed";

type Properties = Record<string, string | number | boolean>;

/** Records an event. Analytics must never break the page, so any failure is ignored. */
export function trackEvent(name: AnalyticsEvent, properties?: Properties) {
  try {
    track(name, properties);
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

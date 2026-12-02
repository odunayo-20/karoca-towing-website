import type { Breadcrumb, ErrorEvent } from "@sentry/nextjs";

import { cleanPath } from "@/lib/analytics-events";

/**
 * Error reports keep the error, the stack and the page, and nothing about the
 * person: no cookies, headers, form data, query strings or typed text. Paths
 * lose ids, so the private status page of a request is never sent.
 */
export function scrubEvent(event: ErrorEvent): ErrorEvent {
  if (event.request) {
    const { url } = event.request;
    event.request = { url: url ? stripUrl(url) : undefined };
  }
  delete event.user;
  return event;
}

function stripUrl(url: string): string {
  const parsed = URL.parse(url);
  return parsed ? `${parsed.origin}${cleanPath(parsed.pathname)}` : "";
}

/** Only taps are kept: other breadcrumbs (requests, typed input, console) can hold addresses or phone numbers. */
export function keepBreadcrumb(breadcrumb: Breadcrumb): Breadcrumb | null {
  return breadcrumb.category === "ui.click" ? { ...breadcrumb, message: undefined } : null;
}

/** Shared by the browser and the server: off until a DSN is set, and never sends personal data. */
export const sentryOptions = {
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  enabled: Boolean(process.env.NEXT_PUBLIC_SENTRY_DSN),
  environment: process.env.NODE_ENV,
  sendDefaultPii: false,
  tracesSampleRate: 0,
  beforeSend: scrubEvent,
  beforeBreadcrumb: keepBreadcrumb,
};

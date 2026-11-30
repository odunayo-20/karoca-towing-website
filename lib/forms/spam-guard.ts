import "server-only";

import { headers } from "next/headers";

import type { BotSignals } from "@/lib/forms/result";
import { isRateLimited } from "@/lib/rate-limit";

/** Submissions faster than this are treated as bots. */
const MIN_FILL_TIME_MS = 3000;

/** At most this many submissions per form per connection in the window. */
const RATE_LIMIT = { limit: 5, windowMs: 10 * 60 * 1000 };

/** True when the honeypot is filled in or the form was sent too quickly. */
export function looksLikeBot({ website, fillTimeMs }: BotSignals): boolean {
  return Boolean(website) || fillTimeMs < MIN_FILL_TIME_MS;
}

/** Counts a submission for this form and connection; true once over the limit. */
export async function isOverRateLimit(form: string): Promise<boolean> {
  const requestHeaders = await headers();
  const ip =
    requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  return isRateLimited(`${form}:${ip}`, RATE_LIMIT);
}

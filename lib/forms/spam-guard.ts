import "server-only";

import { headers } from "next/headers";

import type { BotSignals } from "@/lib/forms/result";
import { isRateLimitedDb } from "@/lib/rate-limit-db";

/** Submissions faster than this are treated as bots. */
const MIN_FILL_TIME_MS = 3000;

/** At most this many submissions per form per connection in the window. */
const RATE_LIMIT = { limit: 5, windowMs: 10 * 60 * 1000 };

/** True when the honeypot is filled in or the form was sent too quickly. */
export function looksLikeBot({ website, fillTimeMs }: BotSignals): boolean {
  return Boolean(website) || fillTimeMs < MIN_FILL_TIME_MS;
}

/**
 * The visitor's IP address as the host's proxy saw it. The first value of
 * `x-forwarded-for` is whatever the visitor sent, so it is never used: the
 * platform's own headers come first, then the LAST forwarded value, which is the
 * one our nearest proxy added.
 */
export async function clientIp(): Promise<string> {
  const requestHeaders = await headers();
  const forwarded = requestHeaders.get("x-forwarded-for")?.split(",").at(-1)?.trim();
  return (
    requestHeaders.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    requestHeaders.get("x-real-ip")?.trim() ||
    forwarded ||
    "unknown"
  );
}

/** Counts a submission for this form and connection; true once over the limit. Kept in the database. */
export async function isOverRateLimit(form: string): Promise<boolean> {
  return isRateLimitedDb(`${form}:${await clientIp()}`, RATE_LIMIT);
}

/**
 * Limits what one form can do overall and to one email address, so it cannot be
 * used to flood the inbox or to mail-bomb a third party with confirmation emails.
 */
export async function isOverAbuseLimit(form: string, email?: string): Promise<boolean> {
  const hour = 60 * 60 * 1000;
  if (await isRateLimitedDb(`${form}:all`, { limit: 300, windowMs: hour })) return true;
  return email ? isRateLimitedDb(`${form}:to:${email.toLowerCase()}`, { limit: 3, windowMs: hour }) : false;
}

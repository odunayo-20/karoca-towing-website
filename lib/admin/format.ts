import { fill, intlLocales } from "@/lib/admin/i18n/config";
import en from "@/lib/admin/i18n/messages/en";
import type { Locale } from "@/lib/i18n/config";

import type { JobStatus } from "./options";

/** Euro cents as a price, for example 12500 gives "125,00 €". English keeps the Croatian number style. */
export function formatMoney(cents: number, locale: Locale = "en") {
  const tag = locale === "en" ? "hr-HR" : intlLocales[locale];
  return new Intl.NumberFormat(tag, { style: "currency", currency: "EUR" }).format(cents / 100);
}

const zone = "Europe/Zagreb";

const formatters = new Map<string, Intl.DateTimeFormat>();
function formatter(locale: Locale, kind: "dateTime" | "date" | "time") {
  const key = `${locale}:${kind}`;
  let found = formatters.get(key);
  if (!found) {
    const options: Intl.DateTimeFormatOptions =
      kind === "dateTime"
        ? { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }
        : kind === "date"
          ? { day: "2-digit", month: "short", year: "numeric" }
          : { hour: "2-digit", minute: "2-digit" };
    found = new Intl.DateTimeFormat(intlLocales[locale], { ...options, timeZone: zone });
    formatters.set(key, found);
  }
  return found;
}

export const formatDateTime = (date: Date, locale: Locale = "en") => formatter(locale, "dateTime").format(date);
export const formatDate = (date: Date, locale: Locale = "en") => formatter(locale, "date").format(date);
export const formatTime = (date: Date, locale: Locale = "en") => formatter(locale, "time").format(date);

/** An ISO date such as "2026-11-30" as "30 Nov 2026". */
export const formatIsoDate = (iso: string, locale: Locale = "en") =>
  formatter(locale, "date").format(new Date(`${iso}T12:00:00Z`));

/** The current time; a function so screens do not read the clock while rendering. */
export const currentTime = () => Date.now();

/** Whole minutes from `from` to `to` (default: now), never negative. */
export function minutesBetween(from: Date, to: number = currentTime()) {
  return Math.max(0, Math.round((to - from.getTime()) / 60000));
}

/** "5 min ago", "3 h ago", "2 d ago"; pass `t.common.time` for another language. */
export function timeAgo(from: Date, now: number = currentTime(), words: Record<keyof typeof en.common.time, string> = en.common.time) {
  const minutes = minutesBetween(from, now);
  if (minutes < 1) return words.justNow;
  if (minutes < 60) return fill(words.minutesAgo, { n: minutes });
  if (minutes < 60 * 24) return fill(words.hoursAgo, { n: Math.floor(minutes / 60) });
  return fill(words.daysAgo, { n: Math.floor(minutes / (60 * 24)) });
}

/** Colour family of a job status badge. */
export type Tone = "amber" | "blue" | "green" | "red" | "grey";

export const statusTone: Record<JobStatus, Tone> = {
  new: "amber",
  assigned: "blue",
  en_route: "blue",
  arrived: "green",
  completed: "green",
  cancelled: "grey",
};

/** Escapes a value for a CSV cell, and blocks spreadsheet formula injection. */
export function csvCell(value: string | number | null | undefined) {
  const text = value === null || value === undefined ? "" : String(value);
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

const zoneParts = new Intl.DateTimeFormat("en-US", {
  timeZone: zone,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

/** Milliseconds Zagreb is ahead of UTC at the given instant. */
function zagrebOffset(instant: number) {
  const part = (type: string) =>
    Number(zoneParts.formatToParts(new Date(instant)).find((item) => item.type === type)?.value);
  const local = Date.UTC(part("year"), part("month") - 1, part("day"), part("hour"), part("minute"));
  return local - Math.floor(instant / 60000) * 60000;
}

/** A `datetime-local` value ("2026-12-01T14:30") read as Zagreb time; null if malformed. */
export function zagrebLocalToDate(local: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(local);
  if (!match) return null;
  const [year, month, day, hour, minute] = match.slice(1).map(Number);
  const asUtc = Date.UTC(year, month - 1, day, hour, minute);
  const guess = asUtc - zagrebOffset(asUtc);
  return new Date(asUtc - zagrebOffset(guess));
}

/** Today's date in Zagreb as "YYYY-MM-DD". */
export const zagrebToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: zone }).format(new Date(currentTime()));

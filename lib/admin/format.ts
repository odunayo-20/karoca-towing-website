import en from "@/lib/i18n/messages/en";

import type { JobStatus } from "./options";

/** Staff and business screens are in English, so they reuse the English wording. */
export const situationLabels = en.requestPage.details.situations;
export const vehicleLabels = en.requestPage.details.vehicles;

const money = new Intl.NumberFormat("hr-HR", { style: "currency", currency: "EUR" });

/** Euro cents as a price, for example 12500 → "125,00 €". */
export function formatMoney(cents: number) {
  return money.format(cents / 100);
}

const zone = "Europe/Zagreb";
const dateTime = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: zone,
});
const dateOnly = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: zone,
});
const timeOnly = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: zone });

export const formatDateTime = (date: Date) => dateTime.format(date);
export const formatDate = (date: Date) => dateOnly.format(date);
export const formatTime = (date: Date) => timeOnly.format(date);

/** An ISO date such as "2026-11-30" as "30 Nov 2026". */
export const formatIsoDate = (iso: string) => dateOnly.format(new Date(`${iso}T12:00:00Z`));

/** The current time; a function so screens do not read the clock while rendering. */
export const currentTime = () => Date.now();

/** Whole minutes from `from` to `to` (default: now), never negative. */
export function minutesBetween(from: Date, to: number = currentTime()) {
  return Math.max(0, Math.round((to - from.getTime()) / 60000));
}

/** "5 min ago", "3 h ago", "2 d ago". */
export function timeAgo(from: Date, now: number = currentTime()) {
  const minutes = minutesBetween(from, now);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)} h ago`;
  return `${Math.floor(minutes / (60 * 24))} d ago`;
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

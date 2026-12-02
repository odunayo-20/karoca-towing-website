import { z } from "zod";

/**
 * Every event the site records, shared by the browser (what may be sent) and
 * the server (what is accepted). Anything not listed here is dropped.
 */
export const analyticsEvents = [
  "Page view",
  "Home form continued",
  "Request opened",
  "Request step",
  "Request sent",
  "Request failed",
  "Contact tapped",
  "Error shown",
  "Web vital",
] as const;

export type AnalyticsEvent = (typeof analyticsEvents)[number];

/** The only property names that are stored. None of them can hold who the visitor is. */
export const analyticsProperties = [
  "language",
  "entry",
  "step",
  "situation",
  "vehicle",
  "destination",
  "gaveEmail",
  "choseSituation",
  "error",
  "kind",
  "screen",
  "device",
  "from",
  "metric",
  "value",
  "rating",
] as const;

const allowedProperties = new Set<string>(analyticsProperties);

/** Replaces ids in a path, so the private status page of a request is never stored. */
export function cleanPath(path: string): string {
  return path
    .split(/[?#]/)[0]
    .replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, ":id")
    .slice(0, 120);
}

const properties = z
  .record(z.string(), z.union([z.string().max(80), z.number().finite(), z.boolean()]))
  .transform((value) => Object.fromEntries(Object.entries(value).filter(([key]) => allowedProperties.has(key))));

/** The body of one tracking request. */
export const analyticsBody = z.object({
  name: z.enum(analyticsEvents),
  /** A random number made for one browser tab; it is gone when the tab closes. */
  sessionId: z.string().regex(/^[\w-]{8,40}$/),
  path: z.string().max(300).startsWith("/").transform(cleanPath),
  locale: z.string().regex(/^[a-z]{2}$/).optional(),
  props: properties.optional(),
});

export type AnalyticsBody = z.infer<typeof analyticsBody>;

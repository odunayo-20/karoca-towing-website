export { localeNames } from "@/lib/i18n/config";

/**
 * The portal is offered in English and Croatian only. (The public website and the
 * emails to customers keep all eight languages: see `lib/i18n/config.ts`.)
 */
export const adminLocales = ["en", "hr"] as const;

export type Locale = (typeof adminLocales)[number];

export const isLocale = (value: string): value is Locale => (adminLocales as readonly string[]).includes(value);

/** The portal stays English until a staff member picks another language. */
export const adminDefaultLocale: Locale = "hr";

export const adminLocaleCookie = "admin_lang";

/** Browser locale tags for dates and numbers. */
export const intlLocales: Record<Locale, string> = {
  hr: "hr-HR",
  en: "en-GB",
};

/** Fills {name} placeholders: fill("{n} min ago", { n: 5 }) gives "5 min ago". */
export function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

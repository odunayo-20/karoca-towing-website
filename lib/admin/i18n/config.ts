import { isLocale, locales, type Locale } from "@/lib/i18n/config";

export { isLocale, locales, type Locale };
export { localeNames } from "@/lib/i18n/config";

/** The portal stays English until a staff member picks another language. */
export const adminDefaultLocale: Locale = "en";

export const adminLocaleCookie = "admin_lang";

/** Browser locale tags for dates and numbers. */
export const intlLocales: Record<Locale, string> = {
  hr: "hr-HR",
  en: "en-GB",
  de: "de-DE",
  it: "it-IT",
  cs: "cs-CZ",
  pl: "pl-PL",
  sl: "sl-SI",
  es: "es-ES",
};

/** Fills {name} placeholders: fill("{n} min ago", { n: 5 }) gives "5 min ago". */
export function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

export const locales = [
  "hr",
  "en",
  "de",
  "it",
  "cs",
  "pl",
  "sl",
  "es",
] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "hr";

/** Each language is written in its own language so visitors can find it. */
export const localeNames: Record<Locale, string> = {
  hr: "Hrvatski",
  en: "English",
  de: "Deutsch",
  it: "Italiano",
  cs: "Čeština",
  pl: "Polski",
  sl: "Slovenščina",
  es: "Español",
};

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

import type { Metadata } from "next";

import { locales, type Locale } from "@/lib/i18n/config";

/**
 * Absolute origin of the site, used for canonical, hreflang and sitemap URLs.
 * Set NEXT_PUBLIC_SITE_URL to the live domain (for example https://example.hr).
 * Falls back to Vercel's production domain, then to the local dev server.
 */
export const siteUrl = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),
);

/** Every public page, as the path after the locale segment. */
export const sitePaths = [
  "",
  "/services",
  "/services/towing",
  "/how-it-works",
  "/about",
  "/help",
  "/contact",
  "/privacy",
] as const;

export type SitePath = (typeof sitePaths)[number];

/** The same page in every language, keyed by locale. */
export function languageUrls(path: SitePath): Record<Locale, string> {
  return Object.fromEntries(
    locales.map((locale) => [locale, `/${locale}${path}`]),
  ) as Record<Locale, string>;
}

/**
 * Canonical URL plus hreflang links for one page.
 * x-default points to the root, which redirects by the browser's language.
 */
export function pageAlternates(
  locale: Locale,
  path: SitePath,
): Metadata["alternates"] {
  return {
    canonical: `/${locale}${path}`,
    languages: { ...languageUrls(path), "x-default": "/" },
  };
}

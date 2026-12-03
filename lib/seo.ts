import type { Metadata } from "next";

import { business, serviceKeys, serviceSlugs, type ServiceSlug } from "@/lib/business";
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

export type SitePath =
  | ""
  | "/services"
  | `/services/${ServiceSlug}`
  | "/request"
  | "/booking"
  | "/how-it-works"
  | "/about"
  | "/gallery"
  | "/help"
  | "/contact"
  | "/privacy";

/** Every public page, as the path after the locale segment. */
export const sitePaths: SitePath[] = [
  "",
  "/services",
  ...serviceKeys.map((key) => `/services/${serviceSlugs[key]}` as const),
  "/request",
  "/booking",
  "/how-it-works",
  "/about",
  "/gallery",
  "/help",
  "/contact",
  "/privacy",
];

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

/** Open Graph language and region codes, as Facebook and LinkedIn expect them. */
const ogLocales: Record<Locale, string> = {
  hr: "hr_HR",
  en: "en_US",
  de: "de_DE",
  it: "it_IT",
  cs: "cs_CZ",
  pl: "pl_PL",
  sl: "sl_SI",
  es: "es_ES",
};

/**
 * Everything one public page needs: canonical and hreflang links plus the title and
 * description repeated for link previews on Facebook, WhatsApp, LinkedIn, Telegram,
 * Slack, iMessage, X and others. The share image comes from opengraph-image.tsx and
 * twitter-image.tsx.
 */
export function pageMetadata(
  locale: Locale,
  path: SitePath,
  { title, description }: { title: string; description: string },
): Metadata {
  // A page that sets its own openGraph or twitter drops the image the layout would add,
  // so point at the per-language share image here.
  const image = {
    url: `/${locale}/opengraph-image`,
    width: 1200,
    height: 630,
    alt: business.name,
  };
  return {
    alternates: pageAlternates(locale, path),
    title,
    description,
    openGraph: {
      type: "website",
      siteName: business.name,
      title,
      description,
      url: `/${locale}${path}`,
      locale: ogLocales[locale],
      alternateLocale: locales.filter((l) => l !== locale).map((l) => ogLocales[l]),
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ ...image, url: `/${locale}/twitter-image` }],
    },
  };
}

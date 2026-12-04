import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, IBM_Plex_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import "../globals.css";

import { brandColors } from "@/components/brand-mark";
import { AnalyticsTracker } from "@/components/analytics-tracker";
import { MobileCallBar } from "@/components/layout/mobile-call-bar";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { LocalBusinessJsonLd } from "@/components/local-business-json-ld";
import { QueryProvider } from "@/components/query-provider";
import { business } from "@/lib/business";
import { isLocale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { siteUrl } from "@/lib/seo";

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/** Italic condensed capitals, close to the lettering in the logo. */
const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin", "latin-ext"],
  weight: ["700", "800"],
  style: "italic",
  display: "swap",
});

/** Colours the phone browser bar to match the dark header. */
export const viewport: Viewport = { themeColor: brandColors.ink };

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { meta } = await getDictionary(lang);
  return {
    // Resolves the relative canonical and hreflang URLs set by each page.
    metadataBase: siteUrl,
    title: meta.title.replace("{city}", business.city),
    description: meta.description.replace("{city}", business.city),
    // The share image itself comes from opengraph-image.tsx.
    openGraph: { type: "website", siteName: business.name },
    twitter: { card: "summary_large_image" },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dictionary = await getDictionary(lang);

  return (
    <html
      lang={lang}
      // The staff portal and browser translation tools can change <html lang> before this page hydrates.
      suppressHydrationWarning
      // The site already comes in eight languages; browser auto-translation rewrites the text and breaks hydration.
      translate="no"
      className={`${plexSans.variable} ${barlowCondensed.variable} h-full antialiased`}
    >
      <body className="public-site flex min-h-full flex-col">
        <SiteHeader locale={lang} dictionary={dictionary} />
        <main className="flex-1">
          <QueryProvider>{children}</QueryProvider>
        </main>
        <SiteFooter locale={lang} dictionary={dictionary} />
        {/* These read the current path, which pages with a changing address (the request status page) only know per request. */}
        <Suspense fallback={null}>
          <MobileCallBar label={dictionary.hero.callCta} />
        </Suspense>
        <LocalBusinessJsonLd locale={lang} dictionary={dictionary} />
        <Suspense fallback={null}>
          <AnalyticsTracker />
        </Suspense>
      </body>
    </html>
  );
}

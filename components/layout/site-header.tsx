import Link from "next/link";
import { Suspense } from "react";

import { CallButton } from "@/components/call-button";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";

import { BrandLogo } from "./brand-logo";
import { DesktopNav } from "./desktop-nav";
import { LanguageSwitcher } from "./language-switcher";
import { MobileNav } from "./mobile-nav";
import { getNavLinks } from "./nav-links";

interface SiteHeaderProps {
  locale: Locale;
  dictionary: Dictionary;
}

export function SiteHeader({ locale, dictionary }: SiteHeaderProps) {
  const { nav, header, footer } = dictionary;
  const links = getNavLinks(locale, nav, dictionary.bookingPage.promo.link);

  return (
    <header className="sticky top-0 z-40 bg-ink text-ink-foreground">
      <div className="mx-auto grid h-20 max-w-6xl grid-cols-[auto_1fr] items-center gap-4 px-4 sm:px-6 xl:grid-cols-[1fr_auto_1fr]">
        <Link
          href={`/${locale}`}
          className="shrink-0 justify-self-start rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          <BrandLogo className="h-14 sm:h-16" />
        </Link>

        {/* The current page comes from the URL, which is only known per request. */}
        <Suspense fallback={<span aria-hidden="true" className="hidden h-11 xl:block" />}>
          <DesktopNav links={links} label={header.mainNavLabel} />
        </Suspense>

        <div className="flex items-center justify-self-end gap-2">
          <div className="hidden xl:block">
            <Suspense fallback={<span aria-hidden="true" className="inline-block h-11 w-20" />}>
              <LanguageSwitcher locale={locale} label={header.languageLabel} />
            </Suspense>
          </div>
          <CallButton size="touch" className="rounded-full">
            {header.call}
          </CallButton>
          <div className="xl:hidden">
            <Suspense fallback={<span aria-hidden="true" className="inline-block h-11 w-11 sm:w-28" />}>
              <MobileNav
                locale={locale}
                links={links}
                labels={{
                  menu: header.menuLabel,
                  close: header.closeLabel,
                  mainNav: header.mainNavLabel,
                  languages: footer.languages,
                }}
              />
            </Suspense>
          </div>
        </div>
      </div>
    </header>
  );
}

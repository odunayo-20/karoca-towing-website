import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { CallButton } from "@/components/call-button";
import { business } from "@/lib/business";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";

import { LanguageSwitcher } from "./language-switcher";
import { MobileNav } from "./mobile-nav";
import { getNavLinks } from "./nav-links";

interface SiteHeaderProps {
  locale: Locale;
  dictionary: Dictionary;
}

export function SiteHeader({ locale, dictionary }: SiteHeaderProps) {
  const { nav, header, footer } = dictionary;
  const links = getNavLinks(locale, nav);

  return (
    <header className="sticky top-0 z-40 border-b border-ink-foreground/10 bg-ink text-ink-foreground">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
        <Link href={`/${locale}`} className="shrink-0 rounded-md">
          <Image
            src="/karoca-logo.png"
            alt={business.name}
            width={1200}
            height={600}
            priority
            sizes="112px"
            className="h-12 w-auto sm:h-14"
          />
        </Link>

        <nav
          aria-label={header.mainNavLabel}
          className="ml-6 hidden items-center gap-1 lg:flex"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden lg:block">
            <Suspense fallback={<span aria-hidden="true" className="inline-block h-11 w-20" />}>
              <LanguageSwitcher locale={locale} label={header.languageLabel} />
            </Suspense>
          </div>
          <CallButton size="touch">{header.call}</CallButton>
          <div className="lg:hidden">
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
          </div>
        </div>
      </div>
    </header>
  );
}

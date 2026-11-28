import Image from "next/image";
import Link from "next/link";

import { CallButton } from "@/components/call-button";
import { business } from "@/lib/business";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";

import { LanguageSwitcher } from "./language-switcher";
import { MobileNav, type NavLink } from "./mobile-nav";

interface SiteHeaderProps {
  locale: Locale;
  dictionary: Dictionary;
}

export function SiteHeader({ locale, dictionary }: SiteHeaderProps) {
  const { nav, header, footer } = dictionary;
  const links: NavLink[] = [
    { href: `/${locale}/services`, label: nav.services },
    { href: `/${locale}#how-it-works`, label: nav.howItWorks },
    { href: `/${locale}#coverage`, label: nav.coverage },
    { href: `/${locale}/about`, label: nav.about },
    { href: `/${locale}/help`, label: nav.help },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-ink-foreground/10 bg-ink text-ink-foreground">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
        <Link href={`/${locale}`} className="shrink-0 rounded-md">
          <Image
            src="/logo.png"
            alt={business.name}
            width={2172}
            height={724}
            priority
            sizes="132px"
            className="h-10 w-auto sm:h-11"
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
            <LanguageSwitcher locale={locale} label={header.languageLabel} />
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

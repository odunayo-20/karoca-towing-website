import { BadgeCheck, Mail, MapPin, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import {
  business,
  formatAddress,
  serviceKeys,
  serviceSlugs,
} from "@/lib/business";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";

import { LanguageLinks } from "./language-links";
import type { NavLink } from "./mobile-nav";
import { getNavLinks } from "./nav-links";

interface SiteFooterProps {
  locale: Locale;
  dictionary: Dictionary;
}

export function SiteFooter({ locale, dictionary }: SiteFooterProps) {
  const { footer, nav, hero, cta, services } = dictionary;

  const serviceLinks: NavLink[] = serviceKeys.map((key) => ({
    href: `/${locale}/services/${serviceSlugs[key]}`,
    label: services.items[key].title,
  }));

  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="hazard-stripe h-2" aria-hidden="true" />

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.3fr_1.2fr_1fr_1fr] lg:gap-12 lg:py-16">
        <div className="flex flex-col items-start gap-5">
          <Link href={`/${locale}`} className="rounded-md">
            <Image
              src="/logo.png"
              alt={business.name}
              width={2172}
              height={724}
              sizes="168px"
              className="h-14 w-auto"
            />
          </Link>
          <p className="max-w-xs leading-relaxed text-ink-muted">{cta.text}</p>
          {business.hakPartner ? (
            <ul className="flex flex-wrap gap-2">
              <li className="inline-flex items-center gap-2 rounded-full bg-ink-raised px-3 py-1.5 text-sm font-semibold">
                <BadgeCheck aria-hidden="true" className="size-4 text-primary" />
                {hero.hakBadge}
              </li>
            </ul>
          ) : null}
          {business.googleReviewsUrl ? (
            <a
              href={business.googleReviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4 hover:text-primary"
            >
              <Star aria-hidden="true" className="size-4 text-primary" />
              {footer.reviews}
            </a>
          ) : null}
        </div>

        <FooterColumn title={nav.contact}>
          <a
            href={business.phone.href}
            className="inline-flex min-h-11 items-center font-heading text-3xl font-bold tracking-tight text-primary hover:underline hover:underline-offset-4"
          >
            {business.phone.display}
          </a>
          <ul className="mt-3 flex flex-col gap-3 text-ink-muted">
            {business.email ? (
              <FooterInfo icon={<Mail />}>
                <a
                  href={`mailto:${business.email}`}
                  className="break-all text-ink-foreground underline underline-offset-4"
                >
                  {business.email}
                </a>
              </FooterInfo>
            ) : null}
            {business.address ? (
              <FooterInfo icon={<MapPin />}>
                <address className="not-italic">
                  {formatAddress(business.address)}
                </address>
              </FooterInfo>
            ) : (
              <FooterInfo icon={<MapPin />}>{business.city}</FooterInfo>
            )}
          </ul>
        </FooterColumn>

        <FooterColumn title={nav.services} asNav>
          <FooterLinks links={serviceLinks} />
        </FooterColumn>

        <FooterColumn title={footer.pagesTitle} asNav>
          <FooterLinks links={getNavLinks(locale, nav)} />
        </FooterColumn>
      </div>

      {/* Extra bottom space on phones so the call bar never covers this row. */}
      <div className="border-t border-ink-foreground/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 pt-5 pb-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <LanguageLinks locale={locale} label={footer.languages} inline />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-muted">
            <Link
              href={`/${locale}/privacy`}
              className="inline-flex min-h-10 items-center underline underline-offset-4 hover:text-ink-foreground"
            >
              {footer.privacy}
            </Link>
            <p>
              © {business.name}. {footer.rights}
            </p>
          </div>
        </div>
        <p className="mx-auto max-w-6xl px-4 pb-28 text-xs text-ink-muted sm:px-6 lg:pb-5">
          {business.legal.name} · OIB {business.legal.oib}
        </p>
      </div>
    </footer>
  );
}

interface FooterColumnProps {
  title: string;
  /** Link lists are navigation landmarks; contact details are not. */
  asNav?: boolean;
  children: ReactNode;
}

function FooterColumn({ title, asNav = false, children }: FooterColumnProps) {
  const Wrapper = asNav ? "nav" : "div";
  return (
    <Wrapper {...(asNav ? { "aria-label": title } : {})}>
      <h2 className="mb-4 text-sm font-semibold tracking-wide text-ink-muted uppercase">
        {title}
      </h2>
      {children}
    </Wrapper>
  );
}

function FooterLinks({ links }: { links: NavLink[] }) {
  return (
    <ul className="flex flex-col">
      {links.map((link) => (
        <li key={link.href}>
          <Link
            href={link.href}
            className="inline-flex min-h-10 items-center text-ink-foreground/90 transition-colors hover:text-primary"
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function FooterInfo({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span aria-hidden="true" className="mt-0.5 text-primary [&_svg]:size-5">
        {icon}
      </span>
      <span>{children}</span>
    </li>
  );
}

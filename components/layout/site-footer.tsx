import { Mail, MapPin, Phone, Star } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { LiveDot } from "@/components/live-dot";
import {
  business,
  formatAddress,
  serviceKeys,
  serviceSlugs,
} from "@/lib/business";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";

import { BrandLogo } from "./brand-logo";
import { LanguageLinks } from "./language-links";
import type { NavLink } from "./mobile-nav";
import { getNavLinks } from "./nav-links";

interface SiteFooterProps {
  locale: Locale;
  dictionary: Dictionary;
}

export function SiteFooter({ locale, dictionary }: SiteFooterProps) {
  const { footer, nav, cta, services, aboutPage } = dictionary;

  const serviceLinks: NavLink[] = serviceKeys.map((key) => ({
    href: `/${locale}/services/${serviceSlugs[key]}`,
    label: services.items[key].title,
  }));

  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr] lg:gap-12">
          {/* Who we are, and whether we are open. */}
          <div className="flex flex-col items-start gap-5 sm:col-span-2 lg:col-span-1">
            <Link href={`/${locale}`} className="rounded-md">
              <BrandLogo className="h-20" />
            </Link>
            <p className="max-w-xs leading-relaxed text-ink-muted">{cta.text}</p>
            {business.openAllHours ? (
              <p className="inline-flex items-center gap-2.5 rounded-full border border-ink-foreground/15 px-4 py-2 text-sm font-semibold">
                <LiveDot />
                {aboutPage.principles.items.available.title}
              </p>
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

          <FooterColumn title={nav.services} asNav>
            <FooterLinks links={serviceLinks} />
          </FooterColumn>

          <FooterColumn title={footer.pagesTitle} asNav>
            <FooterLinks links={getNavLinks(locale, nav, dictionary.bookingPage.promo.link)} />
          </FooterColumn>

          {/* All the ways to reach us, in one place. */}
          <FooterColumn title={nav.contact}>
            <ul className="flex flex-col gap-4">
              <ContactLine icon={<Phone />}>
                <a
                  href={business.phone.href}
                  translate="no"
                  className="font-heading text-2xl font-extrabold tracking-tight !text-primary hover:underline hover:underline-offset-4"
                >
                  {business.phone.display}
                </a>
              </ContactLine>
              {business.email ? (
                <ContactLine icon={<Mail />}>
                  <a
                    href={`mailto:${business.email}`}
                    className="break-all underline underline-offset-4 hover:text-primary"
                  >
                    {business.email}
                  </a>
                </ContactLine>
              ) : null}
              <ContactLine icon={<MapPin />}>
                {business.address ? (
                  <address className="not-italic">
                    {formatAddress(business.address)}
                  </address>
                ) : (
                  business.city
                )}
              </ContactLine>
            </ul>
          </FooterColumn>
        </div>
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
        {business.legal ? (
          <p className="mx-auto max-w-6xl px-4 pb-28 text-xs text-ink-muted sm:px-6 lg:pb-5">
            {business.legal.name} · OIB {business.legal.oib}
          </p>
        ) : (
          <div aria-hidden="true" className="pb-24 lg:pb-0" />
        )}
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  asNav = false,
  children,
}: {
  title: string;
  /** Link lists are navigation landmarks; contact details are not. */
  asNav?: boolean;
  children: ReactNode;
}) {
  const Wrapper = asNav ? "nav" : "div";
  return (
    <Wrapper {...(asNav ? { "aria-label": title } : {})}>
      <h2 className="mb-4 text-sm font-semibold tracking-[0.12em] text-primary uppercase">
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

function ContactLine({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span aria-hidden="true" className="mt-1 text-primary [&_svg]:size-5">
        {icon}
      </span>
      <span className="text-ink-muted [&_a]:text-ink-foreground">{children}</span>
    </li>
  );
}

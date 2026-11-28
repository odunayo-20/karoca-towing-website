import { Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { business } from "@/lib/business";
import { localeNames, locales, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";

interface SiteFooterProps {
  locale: Locale;
  dictionary: Dictionary;
}

export function SiteFooter({ locale, dictionary }: SiteFooterProps) {
  const { footer } = dictionary;

  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="hazard-stripe h-2" aria-hidden="true" />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1fr_auto] md:items-end">
        <div className="flex flex-col items-start gap-4">
          <Image
            src="/logo.png"
            alt={business.name}
            width={2172}
            height={724}
            sizes="160px"
            className="h-14 w-auto"
          />
          <a
            href={business.phone.href}
            className="inline-flex min-h-11 items-center gap-2 text-lg font-semibold"
          >
            <Phone aria-hidden="true" className="size-5 text-primary" />
            {business.phone.display}
          </a>
        </div>

        <nav aria-label={footer.languages}>
          <p className="mb-2 text-sm font-medium text-ink-muted">
            {footer.languages}
          </p>
          <ul className="flex flex-wrap gap-x-1 gap-y-0.5">
            {locales.map((target) => (
              <li key={target}>
                <Link
                  href={`/${target}`}
                  hrefLang={target}
                  aria-current={target === locale ? "true" : undefined}
                  className="inline-flex min-h-9 items-center rounded-md px-2 text-sm text-ink-muted hover:text-ink-foreground aria-[current=true]:font-semibold aria-[current=true]:text-ink-foreground"
                >
                  {localeNames[target]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="border-t border-ink-foreground/10 px-4 py-4 text-center text-sm text-ink-muted">
        © {business.name}. {footer.rights}
      </p>
    </footer>
  );
}

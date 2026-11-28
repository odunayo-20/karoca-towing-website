import Link from "next/link";

import { localeNames, locales, type Locale } from "@/lib/i18n/config";

interface LanguageLinksProps {
  locale: Locale;
  label: string;
}

/** Plain list of language links for dark surfaces (footer, mobile menu). */
export function LanguageLinks({ locale, label }: LanguageLinksProps) {
  return (
    <nav aria-label={label}>
      <p className="mb-2 text-sm font-medium text-ink-muted">{label}</p>
      <ul className="flex flex-wrap gap-x-1 gap-y-0.5">
        {locales.map((target) => (
          <li key={target}>
            <Link
              href={`/${target}`}
              hrefLang={target}
              aria-current={target === locale ? "true" : undefined}
              className="inline-flex min-h-10 items-center rounded-md px-2 text-sm text-ink-muted hover:text-ink-foreground aria-[current=true]:font-semibold aria-[current=true]:text-ink-foreground"
            >
              {localeNames[target]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

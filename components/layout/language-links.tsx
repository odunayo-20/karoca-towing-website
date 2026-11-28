import Link from "next/link";

import { localeNames, locales, type Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

interface LanguageLinksProps {
  locale: Locale;
  label: string;
  /** Puts the label on the same row as the links (footer bottom bar). */
  inline?: boolean;
}

/** Plain list of language links for dark surfaces (footer, mobile menu). */
export function LanguageLinks({ locale, label, inline = false }: LanguageLinksProps) {
  return (
    <nav
      aria-label={label}
      className={cn(inline && "flex flex-wrap items-center gap-x-2")}
    >
      <p className={cn("text-sm font-medium text-ink-muted", !inline && "mb-2")}>
        {label}
      </p>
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

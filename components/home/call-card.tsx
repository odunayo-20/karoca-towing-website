import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { business } from "@/lib/business";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";

interface CallCardProps {
  locale: Locale;
  dictionary: Dictionary;
}

/**
 * Prepares a stressed caller: the number, plus what to have ready.
 * The large number is desktop-only; on phones the hero call button sits right above.
 */
export function CallCard({ locale, dictionary }: CallCardProps) {
  const { ready } = dictionary.hero;

  return (
    <aside
      aria-labelledby="call-card-title"
      className="overflow-hidden rounded-3xl bg-ink-raised ring-1 ring-ink-foreground/10"
    >
      <div className="p-6 sm:p-8">
        <div className="mb-6 hidden border-b border-ink-foreground/10 pb-6 lg:block">
          <p className="text-sm font-semibold text-ink-muted">
            {dictionary.coverage.phoneTitle}
          </p>
          <a
            href={business.phone.href}
            className="mt-1 inline-block font-heading text-4xl font-bold tracking-tight text-primary"
          >
            {business.phone.display}
          </a>
        </div>

        <h2 id="call-card-title" className="text-xl font-semibold">
          {ready.title}
        </h2>
        <ol className="mt-4 flex flex-col gap-3">
          {ready.items.map((item, index) => (
            <li key={item} className="flex items-center gap-3 text-lg">
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground"
              >
                {index + 1}
              </span>
              {item}
            </li>
          ))}
        </ol>

        <Link
          href={`/${locale}/help`}
          className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold text-ink-foreground underline-offset-4 hover:underline"
        >
          {ready.helpLink}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
      <div className="hazard-stripe h-3" aria-hidden="true" />
    </aside>
  );
}

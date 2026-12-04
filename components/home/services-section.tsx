import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { serviceIcons } from "@/components/service-icons";
import { serviceKeys, serviceSlugs } from "@/lib/business";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";

interface ServicesSectionProps {
  locale: Locale;
  dictionary: Dictionary;
}

/**
 * A tariff-sheet grid: hairline cells, square corners, numbered like entries in
 * a dispatch ledger. Every service has the same weight: they are all on offer.
 */
export function ServicesSection({ locale, dictionary }: ServicesSectionProps) {
  const { services, servicesPage } = dictionary;

  return (
    <section id="services" className="scroll-mt-16 bg-background">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <header className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              {services.title}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              {services.intro}
            </p>
          </div>
          <Link
            href={`/${locale}/services`}
            className="group inline-flex min-h-11 shrink-0 items-center gap-2 self-start border-b-2 border-ink pb-1 font-semibold md:self-auto"
          >
            {servicesPage.allLink}
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
            />
          </Link>
        </header>

        <ul className="mt-12 grid border-t border-l border-ink/15 sm:grid-cols-2 lg:grid-cols-3">
          {serviceKeys.map((key, index) => {
            const Icon = serviceIcons[key];
            const item = services.items[key];

            return (
              <li key={key} className="reveal border-r border-b border-ink/15">
                <Link
                  href={`/${locale}/services/${serviceSlugs[key]}`}
                  className="group relative flex h-full min-h-60 flex-col justify-between gap-8 p-6 transition-colors hover:bg-accent sm:p-7"
                >
                  <div className="flex items-start justify-between">
                    <span
                      aria-hidden="true"
                      className="flex size-14 items-center justify-center rounded-xl bg-ink text-primary"
                    >
                      <Icon className="size-8" strokeWidth={1.5} />
                    </span>
                    <span
                      aria-hidden="true"
                      className="text-sm font-semibold tabular-nums tracking-widest text-muted-foreground"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="pr-8">
                    <h3 className="text-2xl leading-tight font-bold tracking-tight">
                      {item.title}
                    </h3>
                    <p className="mt-3 leading-relaxed text-muted-foreground">
                      {item.text}
                    </p>
                  </div>

                  <ArrowUpRight
                    aria-hidden="true"
                    className="absolute right-6 bottom-6 size-6 text-ink transition-transform group-hover:translate-x-1 group-hover:-translate-y-1 motion-reduce:transition-none sm:right-7 sm:bottom-7"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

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
 * a dispatch ledger. The first service is the core one and gets the large dark cell.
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

        <ul className="mt-12 grid border-t border-l border-ink/15 sm:grid-cols-2 lg:grid-cols-3 lg:grid-rows-3">
          {serviceKeys.map((key, index) => {
            const Icon = serviceIcons[key];
            const item = services.items[key];
            const featured = index === 0;

            return (
              <li
                key={key}
                className={
                  featured
                    ? "reveal border-r border-b border-ink/15 sm:col-span-2 lg:row-span-2"
                    : "reveal border-r border-b border-ink/15"
                }
              >
                <Link
                  href={`/${locale}/services/${serviceSlugs[key]}`}
                  className={
                    featured
                      ? "group relative flex h-full min-h-72 flex-col justify-between gap-12 overflow-hidden bg-ink p-6 text-ink-foreground transition-colors hover:bg-ink-raised sm:p-8 lg:min-h-96"
                      : "group flex h-full min-h-56 flex-col justify-between gap-10 p-6 transition-colors hover:bg-accent sm:p-7"
                  }
                >
                  <div className="flex items-start justify-between">
                    <Icon
                      aria-hidden="true"
                      className={
                        featured ? "size-12 text-primary" : "size-9 text-ink"
                      }
                      strokeWidth={1.5}
                    />
                    <span
                      aria-hidden="true"
                      className={`text-sm font-semibold tabular-nums tracking-widest ${
                        featured ? "text-ink-muted" : "text-muted-foreground"
                      }`}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div>
                    <h3
                      className={
                        featured
                          ? "max-w-md text-4xl leading-none font-extrabold tracking-tight sm:text-5xl"
                          : "text-2xl leading-tight font-bold tracking-tight"
                      }
                    >
                      {item.title}
                    </h3>
                    <p
                      className={`mt-3 max-w-md leading-relaxed ${
                        featured ? "text-ink-muted" : "text-muted-foreground"
                      }`}
                    >
                      {item.text}
                    </p>
                  </div>

                  <ArrowUpRight
                    aria-hidden="true"
                    className={`absolute right-6 bottom-6 size-6 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1 motion-reduce:transition-none ${
                      featured ? "text-primary" : "text-ink"
                    } ${featured ? "sm:right-8 sm:bottom-8" : ""}`}
                  />

                  {featured && (
                    <span
                      aria-hidden="true"
                      className="hazard-stripe absolute inset-x-0 bottom-0 h-2"
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { serviceIcons } from "@/components/service-icons";
import { serviceKeys } from "@/lib/business";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";

interface ServiceDetailListProps {
  locale: Locale;
  dictionary: Dictionary;
}

export function ServiceDetailList({
  locale,
  dictionary,
}: ServiceDetailListProps) {
  const { services, servicesPage } = dictionary;

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[14rem_1fr] lg:gap-16 lg:py-20">
      {/* Jump links: helps desktop visitors find one service in a long page. */}
      <nav
        aria-label={servicesPage.indexLabel}
        className="hidden lg:sticky lg:top-24 lg:block lg:self-start"
      >
        <p className="mb-3 text-sm font-semibold tracking-wide text-muted-foreground uppercase">
          {servicesPage.indexLabel}
        </p>
        <ul className="flex flex-col border-l-2 border-border">
          {serviceKeys.map((key) => (
            <li key={key}>
              <a
                href={`#${key}`}
                className="-ml-0.5 flex min-h-10 items-center border-l-2 border-transparent pl-4 font-medium text-muted-foreground transition-colors hover:border-ink hover:text-foreground"
              >
                {services.items[key].title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="divide-y divide-border">
        {serviceKeys.map((key) => {
          const Icon = serviceIcons[key];
          return (
            <article
              key={key}
              id={key}
              className="reveal flex scroll-mt-20 flex-col gap-4 py-8 first:pt-0 last:pb-0 sm:flex-row sm:gap-6"
            >
              <span
                aria-hidden="true"
                className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-ink text-primary"
              >
                <Icon className="size-7" />
              </span>
              <div>
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  {services.items[key].title}
                </h2>
                <p className="mt-1 text-lg font-medium">
                  {services.items[key].text}
                </p>
                <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
                  {servicesPage.details[key]}
                </p>
                {key === "towing" ? (
                  <Link
                    href={`/${locale}/services/towing`}
                    className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline"
                  >
                    {servicesPage.towingLinkLabel}
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

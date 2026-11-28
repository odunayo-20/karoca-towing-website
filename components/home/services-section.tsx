import { ArrowRight, ChevronRight } from "lucide-react";
import Link from "next/link";

import { serviceIcons } from "@/components/service-icons";
import { serviceKeys } from "@/lib/business";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";

interface ServicesSectionProps {
  locale: Locale;
  dictionary: Dictionary;
}

export function ServicesSection({ locale, dictionary }: ServicesSectionProps) {
  const { services, servicesPage } = dictionary;

  return (
    <section id="services" className="scroll-mt-16 bg-background">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1.8fr] lg:gap-16 lg:py-20">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {services.title}
          </h2>
          <p className="mt-3 max-w-sm text-lg text-muted-foreground">
            {services.intro}
          </p>
          <Link
            href={`/${locale}/services`}
            className="mt-5 inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline"
          >
            {servicesPage.allLink}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>

        <ul className="divide-y divide-border border-y border-border">
          {serviceKeys.map((key) => {
            const Icon = serviceIcons[key];
            const item = services.items[key];
            return (
              <li key={key}>
                <Link
                  href={`/${locale}/services#${key}`}
                  className="group flex items-start gap-4 py-5 transition-colors hover:bg-muted sm:-mx-3 sm:rounded-xl sm:px-3"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-ink text-primary"
                  >
                    <Icon className="size-6" />
                  </span>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold">{item.title}</h3>
                    <p className="mt-1 text-muted-foreground">{item.text}</p>
                  </div>
                  <ChevronRight
                    aria-hidden="true"
                    className="mt-3 size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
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

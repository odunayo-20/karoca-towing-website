import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { AnimatedServicesList } from "@/components/home/animated-services-list";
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

        <AnimatedServicesList locale={locale} items={services.items} />
      </div>
    </section>
  );
}

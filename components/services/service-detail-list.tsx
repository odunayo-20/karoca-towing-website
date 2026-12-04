import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { CallButton } from "@/components/call-button";
import { ServicePhoto } from "@/components/services/service-photo";
import { serviceKeys, serviceSlugs } from "@/lib/business";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";

interface ServiceDetailListProps {
  locale: Locale;
  dictionary: Dictionary;
}

/** One dark card per service: photo on one side, text on the other, sides alternating. */
export function ServiceDetailList({
  locale,
  dictionary,
}: ServiceDetailListProps) {
  const { services, servicesPage, hero } = dictionary;

  return (
    <section className="bg-ink text-ink-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 pt-4 pb-16 sm:px-6 lg:pb-24">
        {serviceKeys.map((key, index) => {
          const href = `/${locale}/services/${serviceSlugs[key]}`;
          return (
            <article
              key={key}
              id={key}
              className={`reveal group flex scroll-mt-20 flex-col overflow-hidden rounded-2xl border border-ink-foreground/10 bg-ink-raised lg:min-h-96 ${
                index % 2 === 1 ? "lg:flex-row-reverse" : "lg:flex-row"
              }`}
            >
              <Link
                href={href}
                tabIndex={-1}
                aria-hidden="true"
                className="block p-4 lg:w-1/2"
              >
                <ServicePhoto
                  service={key}
                  index={String(index + 1).padStart(2, "0")}
                  sizes="(min-width: 1152px) 560px, 100vw"
                  className="aspect-[4/3] rounded-xl lg:aspect-auto lg:h-full lg:min-h-80"
                />
              </Link>

              <div className="flex flex-col justify-center gap-4 p-6 sm:p-10 lg:w-1/2">
                <span
                  aria-hidden="true"
                  className="font-heading text-xl font-extrabold tracking-widest text-primary tabular-nums"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h2 className="text-4xl leading-none font-extrabold tracking-tight sm:text-5xl">
                  {services.items[key].title}
                </h2>
                <p className="text-lg leading-relaxed text-ink-muted">
                  {services.items[key].text}
                </p>
                <p className="leading-relaxed text-ink-muted/90">
                  {servicesPage.details[key]}
                </p>

                <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <CallButton size="xl" className="w-full sm:w-auto">
                    {hero.callCta}
                  </CallButton>
                  <Link
                    href={href}
                    className="group/link inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline"
                  >
                    {servicesPage.serviceLinkLabel}
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-4 text-primary transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 motion-reduce:transition-none"
                    />
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

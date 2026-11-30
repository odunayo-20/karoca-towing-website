import { ArrowLeft, ArrowRight, BadgeCheck, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { BookingPromo } from "@/components/booking/booking-promo";
import { CallButton } from "@/components/call-button";
import { CtaSection } from "@/components/home/cta-section";
import { StepsSection } from "@/components/home/steps-section";
import { serviceIcons } from "@/components/service-icons";
import { ShareLocation } from "@/components/share-location";
import { buttonVariants } from "@/components/ui/button";
import {
  business,
  serviceKeys,
  serviceSlugs,
  type ServiceKey,
} from "@/lib/business";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";
import towTruckPhoto from "@/public/images/tow-truck-coast.webp";

/**
 * Services that end with the vehicle being carried away. Only these show the
 * call-to-delivery steps and the planned-transport booking.
 */
const transportServices: readonly ServiceKey[] = ["towing", "recovery"];

interface ServicePageContentProps {
  locale: Locale;
  service: ServiceKey;
  dictionary: Dictionary;
}

export function ServicePageContent({
  locale,
  service,
  dictionary,
}: ServicePageContentProps) {
  const { hero, helpPage, nav, services, servicesPage } = dictionary;
  const Icon = serviceIcons[service];
  const item = services.items[service];
  const transportsVehicle = transportServices.includes(service);
  const related = serviceKeys.filter((key) => key !== service).slice(0, 3);

  return (
    <>
      <section className="bg-ink text-ink-foreground">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-12 lg:py-16">
          <div className="flex flex-col items-start gap-6">
            <Link
              href={`/${locale}/services`}
              className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink-muted underline-offset-4 hover:text-ink-foreground hover:underline"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              {servicesPage.title}
            </Link>

            <ul className="flex flex-wrap gap-2">
              <li className="inline-flex items-center gap-2 rounded-full bg-ink-raised px-3 py-1.5 text-sm font-semibold">
                <MapPin aria-hidden="true" className="size-4 text-primary" />
                {business.city}
              </li>
              {business.hakPartner ? (
                <li className="inline-flex items-center gap-2 rounded-full bg-ink-raised px-3 py-1.5 text-sm font-semibold">
                  <BadgeCheck aria-hidden="true" className="size-4 text-primary" />
                  {hero.hakBadge}
                </li>
              ) : null}
            </ul>

            <h1 className="text-balance text-4xl leading-[1.05] font-bold tracking-tight sm:text-5xl lg:text-6xl">
              {item.title}
              <span className="block text-primary">{business.city}</span>
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-ink-muted">{item.text}</p>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <CallButton prominent size="xl" className="w-full sm:w-auto">
                {hero.callCta}
                <span className="font-bold">{business.phone.display}</span>
              </CallButton>
              <Link
                href={`/${locale}/how-it-works`}
                className={buttonVariants({
                  variant: "inverse",
                  size: "xl",
                  className: "w-full sm:w-auto",
                })}
              >
                {nav.howItWorks}
              </Link>
            </div>

            <ShareLocation labels={dictionary.shareLocation} />
          </div>

          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl lg:aspect-auto lg:min-h-96">
            <Image
              src={towTruckPhoto}
              alt={hero.imageAlt}
              fill
              priority
              placeholder="blur"
              sizes="(min-width: 1024px) 46vw, 100vw"
              className="object-cover object-[75%_50%]"
            />
          </div>
        </div>
        <div className="hazard-stripe h-2" aria-hidden="true" />
      </section>

      <section className="bg-background">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_0.85fr] lg:gap-16 lg:py-20">
          <article className="reveal">
            <span className="flex size-12 items-center justify-center rounded-xl bg-ink text-primary">
              <Icon aria-hidden="true" className="size-6" />
            </span>
            <h2 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">
              {servicesPage.detailsTitle}
            </h2>
            <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              {servicesPage.details[service]}
            </p>
          </article>

          <aside className="reveal rounded-2xl bg-muted p-6 sm:p-8">
            <h2 className="text-xl font-bold tracking-tight">{helpPage.checklist.title}</h2>
            <p className="mt-2 text-muted-foreground">{helpPage.checklist.intro}</p>
            <ul className="mt-5 space-y-3">
              {helpPage.checklist.items.map((checklistItem) => (
                <li key={checklistItem} className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 size-2 shrink-0 rounded-full bg-primary"
                  />
                  <span>{checklistItem}</span>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>

      {transportsVehicle ? (
        <>
          <StepsSection dictionary={dictionary} />
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
            <BookingPromo locale={locale} labels={dictionary.bookingPage.promo} />
          </div>
        </>
      ) : null}

      <section className="bg-muted">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{services.title}</h2>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {related.map((key) => {
              const RelatedIcon = serviceIcons[key];
              return (
                <li key={key}>
                  <Link
                    href={`/${locale}/services/${serviceSlugs[key]}`}
                    className="group flex h-full flex-col rounded-2xl bg-background p-5 ring-1 ring-border transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <span
                      aria-hidden="true"
                      className="flex size-11 items-center justify-center rounded-xl bg-ink text-primary"
                    >
                      <RelatedIcon className="size-5" />
                    </span>
                    <span className="mt-4 flex items-center justify-between gap-3 font-semibold">
                      {services.items[key].title}
                      <ArrowRight
                        aria-hidden="true"
                        className="size-4 shrink-0 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                      />
                    </span>
                    <span className="mt-2 text-sm text-muted-foreground">
                      {services.items[key].text}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link
            href={`/${locale}/services`}
            className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline"
          >
            {servicesPage.allLink}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>

      <CtaSection dictionary={dictionary} />
    </>
  );
}

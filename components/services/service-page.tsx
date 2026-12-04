import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { BookingPromo } from "@/components/booking/booking-promo";
import { CallButton } from "@/components/call-button";
import { CtaSection } from "@/components/home/cta-section";
import { StepsSection } from "@/components/home/steps-section";
import { ServicePhoto } from "@/components/services/service-photo";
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
import { serviceImages } from "@/lib/service-images";

/**
 * Services that end with the vehicle being carried away. Only these show the
 * call-to-delivery steps and the planned-transport booking.
 */
const transportServices: readonly ServiceKey[] = ["carTransport", "machineryTransport", "boatTransport"];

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
  const item = services.items[service];
  const transportsVehicle = transportServices.includes(service);
  const related = serviceKeys.filter((key) => key !== service).slice(0, 3);

  return (
    <>
      {/* Photo banner with the title set over it. */}
      <section className="relative isolate flex min-h-[28rem] items-end overflow-hidden bg-ink text-ink-foreground lg:min-h-[34rem]">
        <Image
          src={serviceImages[service]}
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/60 to-ink/10"
        />

        <div className="mx-auto w-full max-w-6xl px-4 pt-10 pb-10 sm:px-6 lg:pb-14">
          <Link
            href={`/${locale}/services`}
            className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink-foreground/90 underline-offset-4 hover:underline"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            {servicesPage.title}
          </Link>
          <h1 className="mt-4 max-w-4xl text-balance text-5xl leading-[0.95] font-extrabold tracking-tight sm:text-6xl lg:text-8xl">
            {item.title}
            <span className="mt-2 block text-primary">{business.city}</span>
          </h1>
        </div>
      </section>

      {/* Lead-in: what it is, and the ways to act on it. */}
      <section className="bg-ink text-ink-foreground">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-16 lg:py-14">
          <p className="max-w-2xl text-xl leading-relaxed sm:text-2xl">
            {item.text}
          </p>
          <div className="flex flex-col items-start gap-4">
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
        </div>
      </section>

      <section className="border-t border-ink/15 bg-background">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:gap-20 lg:py-20">
          <article className="reveal">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              {servicesPage.detailsTitle}
            </h2>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              {servicesPage.details[service]}
            </p>
          </article>

          <aside className="reveal bg-muted p-6 sm:p-8">
            <h2 className="text-2xl font-extrabold tracking-tight">
              {helpPage.checklist.title}
            </h2>
            <p className="mt-2 text-muted-foreground">
              {helpPage.checklist.intro}
            </p>
            <ul className="mt-6 space-y-3">
              {helpPage.checklist.items.map((checklistItem) => (
                <li key={checklistItem} className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex size-5 shrink-0 items-center justify-center bg-primary text-ink"
                  >
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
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

      <section className="bg-background">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              {services.title}
            </h2>
            <Link
              href={`/${locale}/services`}
              className="group inline-flex min-h-11 items-center gap-2 self-start border-b-2 border-ink pb-1 font-semibold md:self-auto"
            >
              {servicesPage.allLink}
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
              />
            </Link>
          </header>

          <ul className="mt-10 grid gap-6 md:grid-cols-3">
            {related.map((key) => (
              <li key={key}>
                <Link
                  href={`/${locale}/services/${serviceSlugs[key]}`}
                  className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                >
                  <ServicePhoto
                    service={key}
                    index={String(serviceKeys.indexOf(key) + 1).padStart(2, "0")}
                    sizes="(min-width: 768px) 368px, 100vw"
                    className="aspect-[4/3]"
                  />
                  <span className="mt-4 flex items-start justify-between gap-3">
                    <span>
                      <span className="block text-xl font-bold tracking-tight">
                        {services.items[key].title}
                      </span>
                      <span className="mt-1 block text-sm text-muted-foreground">
                        {services.items[key].text}
                      </span>
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="mt-1 size-5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaSection dictionary={dictionary} />
    </>
  );
}

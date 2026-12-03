import { BadgeCheck, MapPin } from "lucide-react";
import Image from "next/image";

import { CallButton } from "@/components/call-button";
import { HeroRequestCard } from "@/components/home/hero-request-card";
import { principleIcons, visiblePrincipleKeys } from "@/components/principles";
import { business } from "@/lib/business";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";
import truckPhoto from "@/public/images/hero-tow-truck.webp";

export function Hero({ locale, dictionary }: { locale: Locale; dictionary: Dictionary }) {
  const { hero } = dictionary;
  const principles = dictionary.aboutPage.principles.items;
  const title = hero.title.replace("{city}", business.city);
  const text = hero.text.replace("{city}", business.city);

  return (
    <section className="bg-ink text-ink-foreground">
      <div className="relative flex min-h-[80svh] flex-col justify-center">
        {/* Phones and tablets: the photo's own 16:9 shape above the headline, so nothing is cropped.
            Desktop: the right half, edge to edge. */}
        <div className="relative aspect-video lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-1/2">
          <Image
            src={truckPhoto}
            alt={hero.photoAlt}
            fill
            priority
            placeholder="blur"
            sizes="(min-width: 1024px) 50vw, 100vw"
            // Favours the right side so the plate and the trailer stay in frame on the narrow desktop crop.
            className="object-cover object-[80%_50%]"
          />
        </div>

        <div className="mx-auto grid w-full max-w-6xl px-4 sm:px-6 lg:grid-cols-2">
          <div className="flex flex-col items-start gap-6 py-10 sm:py-14 lg:gap-3 lg:py-4 lg:pr-12">
            <ul className="flex flex-wrap gap-2">
              <li className="inline-flex items-center gap-2 rounded-full bg-ink-raised px-3 py-1.5 text-sm font-semibold">
                <MapPin aria-hidden="true" className="size-4 text-primary" />
                {business.city}
              </li>
              {business.hakPartner ? (
                <li className="inline-flex items-center gap-2 rounded-full bg-ink-raised px-3 py-1.5 text-sm font-semibold">
                  <BadgeCheck
                    aria-hidden="true"
                    className="size-4 text-primary"
                  />
                  {hero.hakBadge}
                </li>
              ) : null}
            </ul>

            <h1 className="text-balance text-4xl leading-[1.05] font-bold tracking-tight sm:text-5xl lg:text-5xl xl:text-6xl">
              {title}
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-ink-muted lg:text-base">
              {text}
            </p>

            {/* Calling stays first: it is the fastest way to get help. */}
            <CallButton prominent size="xl" className="w-full sm:w-auto">
              {hero.callCta}
              <span className="font-bold">{business.phone.display}</span>
            </CallButton>

            <HeroRequestCard locale={locale} labels={dictionary.requestPage} />
          </div>
        </div>
      </div>

      {/* Trust strip: the same commitments as the About page, in short form. */}
      <div className="border-t border-ink-foreground/10">
        <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-5 px-4 py-6 sm:px-6 lg:grid-cols-4">
          {visiblePrincipleKeys.map((key) => {
            const Icon = principleIcons[key];
            return (
              <li key={key} className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-ink-raised text-primary"
                >
                  <Icon className="size-5" />
                </span>
                <span className="text-sm font-semibold leading-snug sm:text-base">
                  {principles[key].title}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

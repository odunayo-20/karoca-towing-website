import { BadgeCheck } from "lucide-react";
import Image from "next/image";

import { CallButton } from "@/components/call-button";
import { principleIcons, visiblePrincipleKeys } from "@/components/principles";
import { buttonVariants } from "@/components/ui/button";
import { business } from "@/lib/business";
import type { Dictionary } from "@/lib/i18n/dictionary";
import truckPhoto from "@/public/images/tow-truck-coast.webp";

export function Hero({ dictionary }: { dictionary: Dictionary }) {
  const { hero } = dictionary;
  const principles = dictionary.aboutPage.principles.items;

  return (
    <section className="bg-ink text-ink-foreground">
      <div className="relative">
        {/* Phones: a strip above the headline. Desktop: the right half, edge to edge. */}
        <div className="relative h-56 sm:h-80 lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-1/2">
          <Image
            src={truckPhoto}
            alt={hero.imageAlt}
            fill
            priority
            placeholder="blur"
            sizes="(min-width: 1024px) 50vw, 100vw"
            // Keeps the truck cab and its load in frame on the narrow desktop crop.
            className="object-cover object-[75%_50%]"
          />
        </div>

        <div className="mx-auto grid max-w-6xl px-4 sm:px-6 lg:grid-cols-2">
          <div className="flex flex-col items-start gap-6 py-10 sm:py-14 lg:py-24 lg:pr-12">
            {business.openAllHours || business.hakPartner ? (
              <ul className="flex flex-wrap gap-2">
                {business.openAllHours ? (
                  <li className="inline-flex items-center gap-2 rounded-full bg-ink-raised px-3 py-1.5 text-sm font-semibold">
                    <span
                      aria-hidden="true"
                      className="size-2 rounded-full bg-primary"
                    />
                    {hero.badge}
                  </li>
                ) : null}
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
            ) : null}

            <h1 className="text-balance text-4xl leading-[1.05] font-bold tracking-tight sm:text-5xl lg:text-6xl">
              {hero.title}
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-ink-muted">
              {hero.text}
            </p>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row lg:flex-col xl:flex-row">
              <CallButton prominent size="xl" className="w-full sm:w-auto">
                {hero.callCta}
                <span className="font-bold">{business.phone.display}</span>
              </CallButton>
              <a
                href="#services"
                className={buttonVariants({
                  variant: "inverse",
                  size: "xl",
                  className: "w-full sm:w-auto",
                })}
              >
                {hero.servicesCta}
              </a>
            </div>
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

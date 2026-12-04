import { Clock, Construction, MapPin } from "lucide-react";
import Link from "next/link";

import { CallButton } from "@/components/call-button";
import { HeroSlideshow } from "@/components/home/hero-slideshow";
import { buttonVariants } from "@/components/ui/button";
import { business } from "@/lib/business";
import { heroSlideSources } from "@/lib/hero-slides";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";

export function Hero({ locale, dictionary }: { locale: Locale; dictionary: Dictionary }) {
  const { hero, nav, gallery } = dictionary;
  const slides = heroSlideSources.map(({ id, image, alt }) => ({
    id,
    image,
    alt: hero.slideshow.alts[alt],
  }));

  // The city goes on its own line in the brand colour: "Towing and transport in" / "Rijeka".
  const [before, after = ""] = hero.title.split("{city}");
  const facts = [
    { icon: MapPin, text: business.city },
    ...(business.openAllHours
      ? [{ icon: Clock, text: dictionary.aboutPage.principles.items.available.title }]
      : []),
    { icon: Construction, text: dictionary.services.items.machineryTransport.title },
  ];

  return (
    <section className="relative isolate flex min-h-[34rem] bg-ink text-ink-foreground lg:min-h-[40rem]">
      <HeroSlideshow
        slides={slides}
        labels={{
          ...hero.slideshow,
          previous: gallery.lightbox.previous,
          next: gallery.lightbox.next,
        }}
      />

      {/* Lets clicks through to the slideshow buttons underneath; the text itself stays clickable. */}
      <div className="pointer-events-none relative mx-auto flex w-full max-w-6xl flex-col justify-center px-4 pt-14 pb-28 sm:px-6 lg:pt-20 lg:pb-32">
        <div className="pointer-events-auto flex max-w-2xl flex-col items-start gap-6">
          <p className="text-sm font-bold tracking-[0.25em] text-primary uppercase">
            {business.name}
          </p>

          <h1 className="text-balance text-5xl leading-[1] font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
            {before}
            <span className="block text-primary">
              {business.city}
              {after}
            </span>
          </h1>

          <p className="max-w-xl text-lg leading-relaxed text-ink-foreground/85">
            {hero.text.replace("{city}", business.city)}
          </p>

          {/* Calling stays first: it is the fastest way to get help. */}
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <CallButton prominent size="xl">
              {hero.callCta}
              <span className="font-bold">{business.phone.display}</span>
            </CallButton>
            <Link
              href={`/${locale}/services`}
              className={buttonVariants({ variant: "inverse", size: "xl" })}
            >
              {nav.services}
            </Link>
          </div>

          <ul className="flex flex-wrap gap-x-6 gap-y-3 pt-2 text-sm text-ink-foreground/90">
            {facts.map(({ icon: Icon, text }) => (
              <li key={text} className="inline-flex items-center gap-2">
                <Icon aria-hidden="true" className="size-4 text-primary" />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

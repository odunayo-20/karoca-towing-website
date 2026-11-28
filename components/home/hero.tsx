import { CallButton } from "@/components/call-button";
import { principleIcons, visiblePrincipleKeys } from "@/components/principles";
import { buttonVariants } from "@/components/ui/button";
import { business } from "@/lib/business";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";

import { CallCard } from "./call-card";

interface HeroProps {
  locale: Locale;
  dictionary: Dictionary;
}

export function Hero({ locale, dictionary }: HeroProps) {
  const { hero } = dictionary;
  const principles = dictionary.aboutPage.principles.items;

  return (
    <section className="bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-16 lg:py-20">
        <div className="flex flex-col items-start gap-6">
          {business.openAllHours ? (
            <p className="inline-flex items-center gap-2 rounded-full bg-ink-raised px-3 py-1.5 text-sm font-semibold">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-primary"
              />
              {hero.badge}
            </p>
          ) : null}

          <h1 className="text-balance text-4xl leading-[1.05] font-bold tracking-tight sm:text-5xl lg:text-6xl">
            {hero.title}
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-ink-muted">
            {hero.text}
          </p>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <CallButton size="xl" className="w-full sm:w-auto">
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

        <CallCard locale={locale} dictionary={dictionary} />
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

import { Phone } from "lucide-react";

import { business } from "@/lib/business";
import type { Dictionary } from "@/lib/i18n/dictionary";

/**
 * Where the knob sits on each factor's track, 0 to 100, in the same order as
 * `servicesPage.pricing.factors`. Purely decorative: it says "these are dials
 * that move the price", not how far. Real prices are quoted by phone.
 */
const knobPositions = [68, 30, 82, 48] as const;

export function PricingFactors({ dictionary }: { dictionary: Dictionary }) {
  const { pricing } = dictionary.servicesPage;
  const { hero } = dictionary;

  return (
    <section className="bg-muted">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.3fr] lg:gap-20 lg:py-24">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            {pricing.title}
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
            {pricing.text}
          </p>
          <a
            href={business.phone.href}
            className="mt-8 inline-flex min-h-14 items-center gap-3 rounded-xl bg-primary px-6 font-bold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Phone aria-hidden="true" className="size-5" />
            <span className="sr-only">{hero.callCta}</span>
            <span translate="no">{business.phone.display}</span>
          </a>
        </div>

        <dl className="divide-y divide-ink/15 border-y border-ink/15">
          {pricing.factors.map((factor, index) => (
            <div key={factor.title} className="reveal py-7">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8">
                <dt className="text-2xl font-bold tracking-tight">
                  {factor.title}
                </dt>
                <dd className="text-muted-foreground sm:max-w-60 sm:text-right">
                  {factor.text}
                </dd>
              </div>

              {/* The dial: a track with tick marks and a knob. */}
              <div aria-hidden="true" className="relative mt-6 h-6">
                <span className="absolute inset-x-0 top-1/2 h-px bg-ink/30" />
                <span
                  className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(90deg, color-mix(in oklab, var(--ink) 35%, transparent) 0 1px, transparent 1px 10%)",
                  }}
                />
                <span
                  className="absolute top-0 size-6 -translate-x-1/2 rounded-full border-4 border-muted bg-primary"
                  style={{ left: `${knobPositions[index] ?? 50}%` }}
                />
              </div>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

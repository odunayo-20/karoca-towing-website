import { Car, Clock, Route, Wrench, type LucideIcon } from "lucide-react";

import type { Dictionary } from "@/lib/i18n/dictionary";

/** Same order as `servicesPage.pricing.factors` in the dictionaries. */
const factorIcons: LucideIcon[] = [Route, Car, Clock, Wrench];

export function PricingFactors({ dictionary }: { dictionary: Dictionary }) {
  const { pricing } = dictionary.servicesPage;

  return (
    <section className="bg-amber-soft">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1.4fr] lg:gap-16 lg:py-20">
        <div>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {pricing.title}
          </h2>
          <p className="mt-3 max-w-md text-lg text-muted-foreground">
            {pricing.text}
          </p>
        </div>

        <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
          {pricing.factors.map((factor, index) => {
            const Icon = factorIcons[index];
            return (
              <div key={factor.title} className="flex items-start gap-3">
                <Icon aria-hidden="true" className="mt-0.5 size-6 shrink-0" />
                <div>
                  <dt className="text-lg font-semibold">{factor.title}</dt>
                  <dd className="mt-0.5 text-muted-foreground">{factor.text}</dd>
                </div>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}

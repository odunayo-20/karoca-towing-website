import {
  Anchor,
  BatteryCharging,
  CircleDot,
  Fuel,
  KeyRound,
  Truck,
  type LucideIcon,
} from "lucide-react";

import { serviceKeys, type ServiceKey } from "@/lib/business";
import type { Dictionary } from "@/lib/i18n/dictionary";

const serviceIcons: Record<ServiceKey, LucideIcon> = {
  towing: Truck,
  jumpStart: BatteryCharging,
  tyreChange: CircleDot,
  fuel: Fuel,
  lockout: KeyRound,
  recovery: Anchor,
};

export function ServicesSection({ dictionary }: { dictionary: Dictionary }) {
  const { services } = dictionary;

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
        </div>

        <ul className="divide-y divide-border border-y border-border">
          {serviceKeys.map((key) => {
            const Icon = serviceIcons[key];
            const item = services.items[key];
            return (
              <li key={key} className="flex items-start gap-4 py-5">
                <span
                  aria-hidden="true"
                  className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-ink text-primary"
                >
                  <Icon className="size-6" />
                </span>
                <div>
                  <h3 className="text-xl font-semibold">{item.title}</h3>
                  <p className="mt-1 text-muted-foreground">{item.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

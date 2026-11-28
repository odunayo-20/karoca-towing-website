import {
  Clock,
  HandCoins,
  MessageSquareText,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

import { business } from "@/lib/business";
import type { Dictionary } from "@/lib/i18n/dictionary";

type PrincipleKey = keyof Dictionary["aboutPage"]["principles"]["items"];

const principleIcons: Record<PrincipleKey, LucideIcon> = {
  available: Clock,
  price: HandCoins,
  care: ShieldCheck,
  communication: MessageSquareText,
};

export function PrinciplesSection({ dictionary }: { dictionary: Dictionary }) {
  const { principles } = dictionary.aboutPage;
  // Only promise round-the-clock availability when the business offers it.
  const keys: PrincipleKey[] = (
    ["available", "price", "care", "communication"] as const
  ).filter((key) => key !== "available" || business.openAllHours);

  return (
    <section className="bg-ink text-ink-foreground">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {principles.title}
        </h2>
        <p className="mt-3 text-lg text-ink-muted">{principles.intro}</p>

        <ul className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
          {keys.map((key) => {
            const Icon = principleIcons[key];
            const item = principles.items[key];
            return (
              <li
                key={key}
                className="flex items-start gap-4 border-l-4 border-primary pl-5"
              >
                <Icon
                  aria-hidden="true"
                  className="mt-1 size-6 shrink-0 text-primary"
                />
                <div>
                  <h3 className="text-xl font-semibold">{item.title}</h3>
                  <p className="mt-1 text-ink-muted">{item.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

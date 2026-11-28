import { Clock, MapPin, type LucideIcon } from "lucide-react";

import { business } from "@/lib/business";
import type { Dictionary } from "@/lib/i18n/dictionary";

interface InfoItem {
  icon: LucideIcon;
  title: string;
  text: string;
}

export function CoverageSection({ dictionary }: { dictionary: Dictionary }) {
  const { coverage } = dictionary;

  // The phone number is deliberately absent: the call band directly below shows it.
  const items: InfoItem[] = [
    {
      icon: MapPin,
      title: coverage.title,
      text: coverage.text.replace("{city}", business.city),
    },
    ...(business.openAllHours
      ? [{ icon: Clock, title: coverage.hoursTitle, text: coverage.hoursText }]
      : []),
  ];

  return (
    <section id="coverage" className="scroll-mt-16 bg-muted">
      <div className="mx-auto grid max-w-6xl gap-4 px-4 py-14 sm:px-6 md:grid-cols-2 lg:py-20">
        {items.map(({ icon: Icon, title, text }) => (
          <div
            key={title}
            className="reveal flex items-start gap-5 rounded-2xl bg-background p-6 sm:p-8"
          >
            <span
              aria-hidden="true"
              className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-ink text-primary"
            >
              <Icon className="size-6" />
            </span>
            <div>
              <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
              <p className="mt-2 max-w-md text-muted-foreground">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

import { Clock, MapPin } from "lucide-react";

import { business } from "@/lib/business";
import type { Dictionary } from "@/lib/i18n/dictionary";

export function CoverageSection({ dictionary }: { dictionary: Dictionary }) {
  const { coverage } = dictionary;

  return (
    <section id="coverage" className="scroll-mt-16 bg-background">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:py-20">
        <div className="flex items-start gap-4">
          <MapPin aria-hidden="true" className="mt-1 size-7 shrink-0" />
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {coverage.title}
            </h2>
            <p className="mt-2 max-w-md text-muted-foreground">
              {coverage.text.replace("{city}", business.city)}
            </p>
          </div>
        </div>

        {business.openAllHours ? (
          <div className="flex items-start gap-4">
            <Clock aria-hidden="true" className="mt-1 size-7 shrink-0" />
            <div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {coverage.hoursTitle}
              </h2>
              <p className="mt-2 text-muted-foreground">{coverage.hoursText}</p>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

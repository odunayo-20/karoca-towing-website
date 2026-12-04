import { ArrowUpRight } from "lucide-react";

import { CALL_CTA_ATTRIBUTE } from "@/components/call-button";
import { business } from "@/lib/business";
import type { Dictionary } from "@/lib/i18n/dictionary";

/** The closing call to action: the phone number itself, set as a headline. */
export function CtaSection({ dictionary }: { dictionary: Dictionary }) {
  const { cta } = dictionary;

  return (
    <section className="relative overflow-hidden bg-primary text-primary-foreground">
      <span aria-hidden="true" className="hazard-stripe block h-2" />
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {cta.title}
        </h2>
        <p className="mt-1 text-lg">{cta.text}</p>

        <a
          href={business.phone.href}
          {...{ [CALL_CTA_ATTRIBUTE]: "" }}
          className="group mt-6 flex items-end justify-between gap-4 border-t-2 border-ink pt-4"
        >
          <span className="font-heading text-[clamp(2.25rem,9.5vw,6.5rem)] leading-none font-extrabold tracking-tight tabular-nums">
            {business.phone.display}
          </span>
          <ArrowUpRight
            aria-hidden="true"
            className="mb-1 size-8 shrink-0 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1 sm:size-14 motion-reduce:transition-none"
            strokeWidth={2}
          />
        </a>
      </div>
    </section>
  );
}

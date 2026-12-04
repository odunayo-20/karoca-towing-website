import { CallButton } from "@/components/call-button";
import { business } from "@/lib/business";
import type { Dictionary } from "@/lib/i18n/dictionary";

/** The closing call to action: a rounded orange card with the call button beside the headline. */
export function CtaSection({ dictionary }: { dictionary: Dictionary }) {
  const { cta } = dictionary;

  return (
    <section className="bg-background">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-20">
        <div className="reveal flex flex-col gap-8 rounded-3xl bg-primary p-8 text-primary-foreground sm:p-12 md:flex-row md:items-center md:justify-between md:gap-12">
          <div className="max-w-2xl">
            <h2 className="text-4xl leading-[0.95] font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              {cta.title}
            </h2>
            <p className="mt-3 text-lg">{cta.text}</p>
          </div>
          <CallButton
            prominent
            variant="ink"
            size="xl"
            className="w-full shrink-0 md:w-auto"
          >
            <span className="font-bold" translate="no">
              {business.phone.display}
            </span>
          </CallButton>
        </div>
      </div>
    </section>
  );
}

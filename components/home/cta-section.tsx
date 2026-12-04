import { CallButton } from "@/components/call-button";
import { business } from "@/lib/business";
import type { Dictionary } from "@/lib/i18n/dictionary";

/**
 * The closing call to action, drawn as a dispatch ticket: the number on the
 * main slip, a perforated tear-off stub with the call button. Contained on a
 * light background, so it shares nothing with a full-width colour band.
 */
export function CtaSection({ dictionary }: { dictionary: Dictionary }) {
  const { cta, hero } = dictionary;

  return (
    <section className="bg-background">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="reveal relative grid overflow-hidden border-2 border-ink bg-accent lg:grid-cols-[1fr_auto]">
          <div className="p-6 sm:p-10 lg:p-12">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              {cta.title}
            </h2>
            <p className="mt-2 text-lg text-ink/80">{cta.text}</p>

            <p
              className="mt-8 font-heading text-[clamp(2.25rem,8vw,5.5rem)] leading-none font-extrabold tracking-tight text-ink tabular-nums"
              translate="no"
            >
              {business.phone.display}
            </p>
          </div>

          {/* The stub: separated by a dashed perforation with notches punched out. */}
          <div className="relative flex items-center border-t-2 border-dashed border-ink bg-primary p-6 sm:p-10 lg:w-80 lg:border-t-0 lg:border-l-2">
            <span
              aria-hidden="true"
              className="absolute -top-3 -left-3 size-6 rounded-full border-2 border-ink bg-background"
            />
            <span
              aria-hidden="true"
              className="absolute -top-3 -right-3 size-6 rounded-full border-2 border-ink bg-background lg:top-auto lg:right-auto lg:-bottom-3 lg:-left-3"
            />
            <CallButton
              prominent
              variant="ink"
              size="xl"
              className="w-full"
            >
              {hero.callCta}
            </CallButton>
          </div>
        </div>
      </div>
    </section>
  );
}

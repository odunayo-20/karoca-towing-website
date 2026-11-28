import { CallButton } from "@/components/call-button";
import { business } from "@/lib/business";
import type { Dictionary } from "@/lib/i18n/dictionary";

export function CtaSection({ dictionary }: { dictionary: Dictionary }) {
  const { cta, hero } = dictionary;

  return (
    <section className="bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between lg:py-16">
        <div>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {cta.title}
          </h2>
          <p className="mt-2 text-lg">{cta.text}</p>
        </div>
        <CallButton
          prominent
          variant="ink"
          size="xl"
          className="w-full md:w-auto"
        >
          {hero.callCta}
          <span className="font-bold">{business.phone.display}</span>
        </CallButton>
      </div>
    </section>
  );
}

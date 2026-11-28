import { CallButton } from "@/components/call-button";
import { business } from "@/lib/business";
import type { Dictionary } from "@/lib/i18n/dictionary";

export function ServicesIntro({ dictionary }: { dictionary: Dictionary }) {
  const { servicesPage, hero } = dictionary;

  return (
    <section className="bg-ink text-ink-foreground">
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-12 sm:px-6 lg:py-16">
        <h1 className="text-4xl leading-[1.05] font-bold tracking-tight sm:text-5xl">
          {servicesPage.title}
        </h1>
        <p className="max-w-xl text-lg leading-relaxed text-ink-muted">
          {servicesPage.intro}
        </p>
        <CallButton size="xl" className="w-full sm:w-auto">
          {hero.callCta}
          <span className="font-bold">{business.phone.display}</span>
        </CallButton>
      </div>
      <div className="hazard-stripe h-2" aria-hidden="true" />
    </section>
  );
}

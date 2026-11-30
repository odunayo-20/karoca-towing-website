import type { Metadata } from "next";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CallChecklist } from "@/components/help/call-checklist";
import { FaqSection } from "@/components/help/faq-section";
import { CtaSection } from "@/components/home/cta-section";
import { StepsSection } from "@/components/home/steps-section";
import { PageIntro } from "@/components/page-intro";
import { business } from "@/lib/business";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { pageAlternates } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/how-it-works">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};

  const { howItWorksPage } = await getDictionary(lang);
  return {
    alternates: pageAlternates(lang, "/how-it-works"),
    title: howItWorksPage.meta.title.replace("{city}", business.city),
    description: howItWorksPage.meta.description.replace(
      "{city}",
      business.city,
    ),
  };
}

export default async function HowItWorksPage({
  params,
}: PageProps<"/[lang]/how-it-works">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const dictionary = await getDictionary(lang);
  const { howItWorksPage } = dictionary;

  return (
    <>
      <PageIntro
        title={howItWorksPage.title.replace("{city}", business.city)}
        intro={howItWorksPage.intro.replace("{city}", business.city)}
        callLabel={dictionary.hero.callCta}
      />
      <StepsSection dictionary={dictionary} />

      <section className="bg-muted">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-12 sm:px-6 md:grid-cols-[1fr_auto] md:items-center lg:py-16">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              {howItWorksPage.trafficInfo.title}
            </h2>
            <p className="mt-2 max-w-2xl leading-relaxed text-muted-foreground">
              {howItWorksPage.trafficInfo.text}
            </p>
          </div>
          <div className="flex flex-col items-start gap-3">
            <a
              href="https://www.hak.hr/info/stanje-na-cestama/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-ink px-5 py-3 font-semibold text-ink-foreground hover:bg-ink-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {howItWorksPage.trafficInfo.linkLabel}
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </a>
            <Link
              href={`/${lang}/services/towing`}
              className="inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {dictionary.servicesPage.towingLinkLabel}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <CallChecklist dictionary={dictionary} />
      <FaqSection dictionary={dictionary} />
      <CtaSection dictionary={dictionary} />
    </>
  );
}

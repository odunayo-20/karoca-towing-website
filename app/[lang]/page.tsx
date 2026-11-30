import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CoverageSection } from "@/components/home/coverage-section";
import { CtaSection } from "@/components/home/cta-section";
import { Hero } from "@/components/home/hero";
import { ServicesSection } from "@/components/home/services-section";
import { StepsSection } from "@/components/home/steps-section";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { pageAlternates } from "@/lib/seo";

/** Title and description come from the layout; this adds canonical and hreflang. */
export async function generateMetadata({
  params,
}: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { alternates: pageAlternates(lang, "") };
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dictionary = await getDictionary(lang);

  return (
    <>
      <Hero locale={lang} dictionary={dictionary} />
      <ServicesSection locale={lang} dictionary={dictionary} />
      <StepsSection dictionary={dictionary} />
      <CoverageSection dictionary={dictionary} />
      <CtaSection dictionary={dictionary} />
    </>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PrinciplesSection } from "@/components/about/principles-section";
import { WhoWeAre } from "@/components/about/who-we-are";
import { CtaSection } from "@/components/home/cta-section";
import { PageHero } from "@/components/page-hero";
import { business } from "@/lib/business";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { aboutPage } = await getDictionary(lang);
  return pageMetadata(lang, "/about", {
    title: aboutPage.meta.title,
    description: aboutPage.meta.description,
  });
}

export default async function AboutPage({
  params,
}: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dictionary = await getDictionary(lang);

  return (
    <>
      <PageHero
        eyebrow={business.name}
        title={dictionary.aboutPage.title}
        intro={dictionary.aboutPage.intro}
      />
      <WhoWeAre locale={lang} dictionary={dictionary} />
      <PrinciplesSection dictionary={dictionary} />
      <CtaSection dictionary={dictionary} />
    </>
  );
}

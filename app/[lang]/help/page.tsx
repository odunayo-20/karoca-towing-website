import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CallChecklist } from "@/components/help/call-checklist";
import { FaqSection } from "@/components/help/faq-section";
import { CtaSection } from "@/components/home/cta-section";
import { PageIntro } from "@/components/page-intro";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { pageAlternates } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/help">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { helpPage } = await getDictionary(lang);
  return {
    alternates: pageAlternates(lang, "/help"),
    title: helpPage.meta.title,
    description: helpPage.meta.description,
  };
}

export default async function HelpPage({ params }: PageProps<"/[lang]/help">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dictionary = await getDictionary(lang);

  return (
    <>
      <PageIntro
        title={dictionary.helpPage.title}
        intro={dictionary.helpPage.intro}
        callLabel={dictionary.hero.callCta}
      />
      <CallChecklist dictionary={dictionary} />
      <FaqSection dictionary={dictionary} />
      <CtaSection dictionary={dictionary} />
    </>
  );
}

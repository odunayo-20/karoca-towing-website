import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CtaSection } from "@/components/home/cta-section";
import { PricingFactors } from "@/components/services/pricing-factors";
import { ServiceDetailList } from "@/components/services/service-detail-list";
import { ServicesHero } from "@/components/services/services-hero";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/services">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { servicesPage } = await getDictionary(lang);
  return pageMetadata(lang, "/services", {
    title: servicesPage.meta.title,
    description: servicesPage.meta.description,
  });
}

export default async function ServicesPage({
  params,
}: PageProps<"/[lang]/services">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dictionary = await getDictionary(lang);

  return (
    <>
      <ServicesHero dictionary={dictionary} />
      <ServiceDetailList locale={lang} dictionary={dictionary} />
      <PricingFactors dictionary={dictionary} />
      <CtaSection dictionary={dictionary} />
    </>
  );
}

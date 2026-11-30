import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { VehicleTowingPageContent } from "@/components/services/vehicle-towing-page";
import { business } from "@/lib/business";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { pageAlternates } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/services/towing">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};

  const dictionary = await getDictionary(lang);
  const towing = dictionary.services.items.towing;

  return {
    alternates: pageAlternates(lang, "/services/towing"),
    title: `${towing.title} — ${business.city} | ${business.name}`,
    description: `${towing.title} — ${business.city}: ${towing.text}`,
  };
}

export default async function VehicleTowingPage({
  params,
}: PageProps<"/[lang]/services/towing">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const dictionary = await getDictionary(lang);

  return <VehicleTowingPageContent locale={lang} dictionary={dictionary} />;
}

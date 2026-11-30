import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ServicePageContent } from "@/components/services/service-page";
import {
  business,
  serviceKeyFromSlug,
  serviceKeys,
  serviceSlugs,
} from "@/lib/business";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { pageAlternates } from "@/lib/seo";

export function generateStaticParams() {
  return serviceKeys.map((key) => ({ service: serviceSlugs[key] }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/services/[service]">): Promise<Metadata> {
  const { lang, service: slug } = await params;
  const service = serviceKeyFromSlug(slug);
  // Failing here, before the page streams, lets an unknown slug answer with a 404 status.
  if (!isLocale(lang) || !service) notFound();

  const item = (await getDictionary(lang)).services.items[service];
  return {
    alternates: pageAlternates(lang, `/services/${serviceSlugs[service]}`),
    title: `${item.title} — ${business.city} | ${business.name}`,
    description: `${item.title} — ${business.city}: ${item.text}`,
  };
}

export default async function ServicePage({
  params,
}: PageProps<"/[lang]/services/[service]">) {
  const { lang, service: slug } = await params;
  const service = serviceKeyFromSlug(slug);
  if (!isLocale(lang) || !service) notFound();

  const dictionary = await getDictionary(lang);
  return <ServicePageContent locale={lang} service={service} dictionary={dictionary} />;
}

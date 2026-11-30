import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ServicePageContent } from "@/components/services/service-page";
import {
  business,
  serviceKeyFromSlug,
  serviceKeys,
  serviceSlugs,
} from "@/lib/business";
import { isLocale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { pageAlternates } from "@/lib/seo";

/**
 * Blocking on purpose: waiting for the URL lets an unknown service answer with a real
 * 404 status. A loading fallback would stream first and turn it into a soft 404 (200).
 * Known services are prerendered, so visitors still get them from the build.
 */
export const instant = false;

/** Every language and service pair, so both URL params are known at build time. */
export function generateStaticParams() {
  return locales.flatMap((lang) =>
    serviceKeys.map((key) => ({ lang, service: serviceSlugs[key] })),
  );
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

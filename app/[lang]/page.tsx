import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BookingPromo } from "@/components/booking/booking-promo";
import { CoverageSection } from "@/components/home/coverage-section";
import { CtaSection } from "@/components/home/cta-section";
import { Hero } from "@/components/home/hero";
import { ServicesSection } from "@/components/home/services-section";
import { StepsSection } from "@/components/home/steps-section";
import { business } from "@/lib/business";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { pageMetadata } from "@/lib/seo";

/** Same text as the layout, plus canonical, hreflang and link-preview tags for this page. */
export async function generateMetadata({
  params,
}: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { meta } = await getDictionary(lang);
  return pageMetadata(lang, "", {
    title: meta.title.replace("{city}", business.city),
    description: meta.description.replace("{city}", business.city),
  });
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
      <section className="bg-background">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-20">
          <BookingPromo locale={lang} labels={dictionary.bookingPage.promo} />
        </div>
      </section>
      <CoverageSection dictionary={dictionary} />
      <CtaSection dictionary={dictionary} />
    </>
  );
}

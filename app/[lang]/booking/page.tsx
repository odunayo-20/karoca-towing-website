import { TriangleAlert } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BookingForm } from "@/components/booking/booking-form";
import { PageIntro } from "@/components/page-intro";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { pageAlternates } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/booking">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { bookingPage } = await getDictionary(lang);
  return {
    alternates: pageAlternates(lang, "/booking"),
    title: bookingPage.meta.title,
    description: bookingPage.meta.description,
  };
}

export default async function BookingPage({
  params,
}: PageProps<"/[lang]/booking">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dictionary = await getDictionary(lang);
  const { bookingPage } = dictionary;

  return (
    <>
      <PageIntro
        title={bookingPage.title}
        intro={bookingPage.intro}
        callLabel={dictionary.hero.callCta}
      />
      <section className="bg-background">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1.6fr] lg:gap-16 lg:py-20">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <p className="flex items-start gap-3 rounded-2xl border-l-8 border-ink bg-amber-soft p-4 font-semibold">
              <TriangleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
              {bookingPage.note}
            </p>
          </div>
          <div className="rounded-3xl bg-muted p-6 sm:p-8">
            <BookingForm
              locale={lang}
              labels={bookingPage.form}
              shared={dictionary.contactPage.form}
            />
          </div>
        </div>
      </section>
    </>
  );
}

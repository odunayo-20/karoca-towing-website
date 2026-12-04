import { TriangleAlert } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BookingForm } from "@/components/booking/booking-form";
import { PageHero } from "@/components/page-hero";
import { business } from "@/lib/business";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/booking">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { bookingPage } = await getDictionary(lang);
  return pageMetadata(lang, "/booking", {
    title: bookingPage.meta.title,
    description: bookingPage.meta.description,
  });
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
      <PageHero
        eyebrow={business.name}
        title={bookingPage.title}
        intro={bookingPage.intro}
      />
      <section className="bg-background">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1.6fr] lg:gap-16 lg:py-20">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <p className="flex items-start gap-4 rounded-2xl bg-ink p-5 font-semibold text-ink-foreground">
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"
              >
                <TriangleAlert className="size-5" />
              </span>
              <span className="pt-1.5">{bookingPage.note}</span>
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

import { TriangleAlert } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BookingPromo } from "@/components/booking/booking-promo";
import { ContactForm } from "@/components/contact/contact-form";
import { ContactHero } from "@/components/contact/contact-hero";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { contactPage } = await getDictionary(lang);
  return pageMetadata(lang, "/contact", {
    title: contactPage.meta.title,
    description: contactPage.meta.description,
  });
}

export default async function ContactPage({
  params,
}: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dictionary = await getDictionary(lang);
  const { form } = dictionary.contactPage;

  return (
    <>
      <ContactHero dictionary={dictionary} />
      <section className="bg-background">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1.3fr] lg:gap-16 lg:py-20">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              {form.title}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">{form.intro}</p>
            <p className="mt-8 flex items-start gap-4 rounded-2xl bg-ink p-5 font-semibold text-ink-foreground">
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"
              >
                <TriangleAlert className="size-5" />
              </span>
              <span className="pt-1.5">{form.urgentNote}</span>
            </p>
          </div>

          <div className="rounded-3xl bg-muted p-6 sm:p-8">
            <ContactForm locale={lang} labels={form} />
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-4 pb-14 sm:px-6 lg:pb-20">
          <BookingPromo locale={lang} labels={dictionary.bookingPage.promo} />
        </div>
      </section>
    </>
  );
}

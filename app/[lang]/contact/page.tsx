import { TriangleAlert } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ContactChannels } from "@/components/contact/contact-channels";
import { ContactForm } from "@/components/contact/contact-form";
import { PageIntro } from "@/components/page-intro";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { contactPage } = await getDictionary(lang);
  return {
    title: contactPage.meta.title,
    description: contactPage.meta.description,
  };
}

export default async function ContactPage({
  params,
}: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dictionary = await getDictionary(lang);
  const { contactPage } = dictionary;

  return (
    <>
      <PageIntro
        title={contactPage.title}
        intro={contactPage.intro}
        callLabel={dictionary.hero.callCta}
      />
      <section className="bg-background">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:py-20">
          <ContactChannels dictionary={dictionary} />

          <div className="rounded-3xl border border-border bg-amber-soft p-6 sm:p-8 lg:self-start">
            <h2 className="text-3xl font-bold tracking-tight">
              {contactPage.form.title}
            </h2>
            <p className="mt-2 text-muted-foreground">
              {contactPage.form.intro}
            </p>
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-background p-3 text-sm font-semibold">
              <TriangleAlert
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
              {contactPage.form.urgentNote}
            </p>
            <div className="mt-6">
              <ContactForm locale={lang} labels={contactPage.form} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

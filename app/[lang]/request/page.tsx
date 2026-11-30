import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { CallButton } from "@/components/call-button";
import { RequestFlow, RequestFlowLoading } from "@/components/request/request-flow";
import { business } from "@/lib/business";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { pageAlternates } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/request">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { requestPage } = await getDictionary(lang);
  return {
    alternates: pageAlternates(lang, "/request"),
    title: requestPage.meta.title,
    description: requestPage.meta.description,
  };
}

export default async function RequestPage({ params }: PageProps<"/[lang]/request">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dictionary = await getDictionary(lang);
  const { requestPage } = dictionary;

  return (
    <>
      {/* Compact heading: the form, not the intro, is what a stranded driver came for. */}
      <section className="bg-ink text-ink-foreground">
        <div className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-8 sm:px-6 sm:py-10">
          <h1 className="text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
            {requestPage.title}
          </h1>
          <p className="text-ink-muted">{requestPage.intro}</p>
          <CallButton prominent size="xl" className="w-full sm:w-auto sm:self-start">
            {dictionary.hero.callCta}
            <span className="font-bold">{business.phone.display}</span>
          </CallButton>
        </div>
        <div className="hazard-stripe h-2" aria-hidden="true" />
      </section>
      <section className="bg-muted">
        <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
          {/* The step is read from the URL in the browser. */}
          <Suspense fallback={<RequestFlowLoading label={requestPage.loading} />}>
            <RequestFlow
              locale={lang}
              labels={requestPage}
              shared={dictionary.contactPage.form}
              callLabel={dictionary.hero.callCta}
            />
          </Suspense>
        </div>
      </section>
    </>
  );
}

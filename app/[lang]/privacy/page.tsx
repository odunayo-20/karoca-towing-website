import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageIntro } from "@/components/page-intro";
import { business, formatAddress } from "@/lib/business";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/privacy">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { privacyPage } = await getDictionary(lang);
  return pageMetadata(lang, "/privacy", {
    title: privacyPage.meta.title,
    description: privacyPage.meta.description,
  });
}

/** Fills in the business facts so they come only from `lib/business.ts`. */
function fillBusinessFacts(text: string) {
  return text
    .replaceAll(
      "{name}",
      business.legal
        ? `${business.legal.name} (OIB ${business.legal.oib})`
        : business.name,
    )
    .replaceAll(
      "{city}",
      business.address ? formatAddress(business.address) : business.city,
    )
    .replaceAll("{phone}", business.phone.display);
}

export default async function PrivacyPage({
  params,
}: PageProps<"/[lang]/privacy">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dictionary = await getDictionary(lang);
  const { privacyPage } = dictionary;

  return (
    <>
      <PageIntro
        title={privacyPage.title}
        intro={privacyPage.intro}
        callLabel={dictionary.hero.callCta}
      />
      <div className="mx-auto flex max-w-3xl flex-col gap-10 px-4 py-14 sm:px-6 lg:py-20">
        {privacyPage.sections.map((section) => (
          <section key={section.title} className="flex flex-col gap-3">
            <h2 className="text-2xl font-bold tracking-tight">{section.title}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className="leading-relaxed text-muted-foreground">
                {fillBusinessFacts(paragraph)}
              </p>
            ))}
          </section>
        ))}
      </div>
    </>
  );
}

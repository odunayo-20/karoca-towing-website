import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageHero } from "@/components/page-hero";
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
      <PageHero
        eyebrow={business.name}
        title={privacyPage.title}
        intro={privacyPage.intro}
      />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[16rem_1fr] lg:gap-20 lg:py-20">
        {/* Contents: jump links to each section. */}
        <nav
          aria-label={privacyPage.title}
          className="hidden lg:sticky lg:top-24 lg:block lg:self-start"
        >
          <ol className="flex flex-col border-l-2 border-ink/15">
            {privacyPage.sections.map((section, index) => (
              <li key={section.title}>
                <a
                  href={`#privacy-${index + 1}`}
                  className="-ml-0.5 flex min-h-10 items-center gap-3 border-l-2 border-transparent py-1 pl-4 text-sm font-medium text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
                >
                  <span aria-hidden="true" className="tabular-nums">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="flex max-w-3xl flex-col gap-6">
          {privacyPage.sections.map((section, index) => (
            <section
              key={section.title}
              id={`privacy-${index + 1}`}
              className="scroll-mt-24 rounded-2xl border border-ink/15 bg-muted p-6 sm:p-8"
            >
              <div className="flex items-start gap-4">
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary font-heading text-lg font-extrabold text-primary-foreground tabular-nums"
                >
                  {index + 1}
                </span>
                <h2 className="pt-1 text-2xl font-extrabold tracking-tight">
                  {section.title}
                </h2>
              </div>
              <div className="mt-4 flex flex-col gap-3 sm:pl-14">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="leading-relaxed text-muted-foreground">
                    {fillBusinessFacts(paragraph)}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}

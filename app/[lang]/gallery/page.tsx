import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { CtaSection } from "@/components/home/cta-section";
import { PageIntro } from "@/components/page-intro";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { pageAlternates } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/gallery">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { gallery } = await getDictionary(lang);
  return {
    alternates: pageAlternates(lang, "/gallery"),
    title: gallery.meta.title,
    description: gallery.meta.description,
  };
}

export default async function GalleryPage({
  params,
}: PageProps<"/[lang]/gallery">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dictionary = await getDictionary(lang);
  const { gallery } = dictionary;

  return (
    <>
      <PageIntro
        title={gallery.title}
        intro={gallery.intro}
        callLabel={dictionary.hero.callCta}
      />
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <GalleryGrid photos={gallery.photos} />
      </div>
      <CtaSection dictionary={dictionary} />
    </>
  );
}

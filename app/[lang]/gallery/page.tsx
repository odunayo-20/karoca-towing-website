import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { CtaSection } from "@/components/home/cta-section";
import { PageHero } from "@/components/page-hero";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/gallery">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { gallery } = await getDictionary(lang);
  return pageMetadata(lang, "/gallery", {
    title: gallery.meta.title,
    description: gallery.meta.description,
  });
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
      <PageHero
        eyebrow={dictionary.nav.gallery}
        title={gallery.title}
        intro={gallery.intro}
      />
      <section className="bg-ink text-ink-foreground">
        <div className="mx-auto max-w-6xl px-4 pt-2 pb-16 sm:px-6 lg:pb-24">
          <GalleryGrid gallery={gallery} />
        </div>
      </section>
      <CtaSection dictionary={dictionary} />
    </>
  );
}

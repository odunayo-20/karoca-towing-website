import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { LogoPanel } from "@/components/logo-panel";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";

interface WhoWeAreProps {
  locale: Locale;
  dictionary: Dictionary;
}

export function WhoWeAre({ locale, dictionary }: WhoWeAreProps) {
  const { who, servicesLink } = dictionary.aboutPage;

  return (
    <section className="bg-background">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-16 lg:py-20">
        <div>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {who.title}
          </h2>
          {who.paragraphs.map((paragraph) => (
            <p
              key={paragraph}
              className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground"
            >
              {paragraph}
            </p>
          ))}
          <Link
            href={`/${locale}/services`}
            className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline"
          >
            {servicesLink}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <LogoPanel />
      </div>
    </section>
  );
}

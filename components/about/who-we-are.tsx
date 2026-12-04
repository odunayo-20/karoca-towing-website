import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { business } from "@/lib/business";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";
import urbanTowing from "@/public/images/gallery/urban-towing.jpg";

interface WhoWeAreProps {
  locale: Locale;
  dictionary: Dictionary;
}

/**
 * The story: the first paragraph set large as a statement, the rest as body
 * text, beside a photo. PLACEHOLDER photo, to be replaced with Karoca's own.
 */
export function WhoWeAre({ locale, dictionary }: WhoWeAreProps) {
  const { who, servicesLink } = dictionary.aboutPage;
  const [lead, ...rest] = who.paragraphs;

  return (
    <section className="bg-background">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-16 lg:py-24">
        <div className="lg:col-span-7">
          <h2 className="text-sm font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            {who.title}
          </h2>
          <p className="mt-5 text-balance text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
            {lead}
          </p>
          {rest.map((paragraph) => (
            <p
              key={paragraph}
              className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground"
            >
              {paragraph}
            </p>
          ))}
          <Link
            href={`/${locale}/services`}
            className="group mt-8 inline-flex min-h-12 items-center gap-2 rounded-xl bg-ink px-6 font-semibold text-ink-foreground transition-colors hover:bg-ink-raised"
          >
            {servicesLink}
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
            />
          </Link>
        </div>

        <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-ink lg:col-span-5">
          <Image
            src={urbanTowing}
            alt=""
            fill
            sizes="(min-width: 1152px) 460px, 100vw"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 to-transparent p-6 pt-20"
          >
            <p className="font-heading text-2xl font-extrabold tracking-widest text-ink-foreground uppercase">
              {business.name}
            </p>
            <p className="text-sm text-primary">{business.city}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

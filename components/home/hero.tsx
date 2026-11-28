import Image from "next/image";

import { CallButton } from "@/components/call-button";
import { buttonVariants } from "@/components/ui/button";
import { business } from "@/lib/business";
import type { Dictionary } from "@/lib/i18n/dictionary";

export function Hero({ dictionary }: { dictionary: Dictionary }) {
  const { hero } = dictionary;

  return (
    <section className="bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-24">
        <div className="flex flex-col items-start gap-6">
          {business.openAllHours ? (
            <p className="inline-flex items-center gap-2 rounded-full bg-ink-raised px-3 py-1.5 text-sm font-semibold">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-primary"
              />
              {hero.badge}
            </p>
          ) : null}

          <h1 className="text-balance text-4xl leading-[1.05] font-bold tracking-tight sm:text-5xl lg:text-6xl">
            {hero.title}
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-ink-muted">
            {hero.text}
          </p>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <CallButton size="xl" className="w-full sm:w-auto">
              {hero.callCta}
              <span className="font-bold">{business.phone.display}</span>
            </CallButton>
            <a
              href="#services"
              className={buttonVariants({
                variant: "inverse",
                size: "xl",
                className: "w-full sm:w-auto",
              })}
            >
              {hero.servicesCta}
            </a>
          </div>
        </div>

        <div className="hidden overflow-hidden rounded-3xl bg-ink-raised ring-1 ring-ink-foreground/10 lg:block">
          <div className="p-10">
            <Image
              src="/logo.png"
              alt=""
              width={2172}
              height={724}
              sizes="480px"
              className="h-auto w-full"
            />
          </div>
          <div className="hazard-stripe h-3" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}

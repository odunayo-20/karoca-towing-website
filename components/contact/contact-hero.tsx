import {
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import { CallButton } from "@/components/call-button";
import { ShareLocation } from "@/components/share-location";
import { business, formatAddress, phoneDigits } from "@/lib/business";
import type { Dictionary } from "@/lib/i18n/dictionary";

interface InfoItem {
  icon: LucideIcon;
  title: string;
  body: ReactNode;
}

const linkClass =
  "inline-flex min-h-11 items-center font-semibold text-ink-foreground underline underline-offset-4";

/** Dark top of the contact page: title, the one phone number as the centrepiece, and the other ways to find us. */
export function ContactHero({ dictionary }: { dictionary: Dictionary }) {
  const { contactPage, coverage, hero } = dictionary;
  const { address, email } = business;
  const addressLine = address ? formatAddress(address) : null;

  const info: InfoItem[] = [
    ...(addressLine
      ? [
          {
            icon: MapPin,
            title: contactPage.base.title,
            body: (
              <>
                <address className="not-italic">{addressLine}</address>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressLine)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  {contactPage.base.mapLink}
                </a>
              </>
            ),
          },
        ]
      : []),
    ...(email
      ? [
          {
            icon: Mail,
            title: contactPage.channels.email,
            body: (
              <a href={`mailto:${email}`} className={`${linkClass} break-all`}>
                {email}
              </a>
            ),
          },
        ]
      : []),
    {
      icon: Navigation,
      title: coverage.title,
      body: coverage.text.replace("{city}", business.city),
    },
    {
      icon: Clock,
      title: coverage.availabilityTitle,
      body: coverage.availabilityText,
    },
  ];

  return (
    <section
      className="bg-ink text-ink-foreground"
      style={{
        backgroundImage:
          "radial-gradient(120% 140% at 90% 0%, color-mix(in oklab, var(--primary) 22%, var(--ink)) 0%, var(--ink) 60%)",
      }}
    >
      <div className="mx-auto max-w-6xl px-4 pt-16 pb-16 sm:px-6 lg:pt-20 lg:pb-20">
        <p className="text-sm font-semibold tracking-[0.12em] text-primary uppercase">
          {business.name}
        </p>
        <h1 className="mt-5 text-balance text-5xl leading-[0.95] font-extrabold tracking-tight sm:text-7xl lg:text-8xl">
          {contactPage.title}
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-muted">
          {contactPage.intro}
        </p>

        <div className="mt-12 grid gap-5 lg:grid-cols-[1.25fr_1fr]">
          <div className="flex flex-col rounded-3xl border border-ink-foreground/10 bg-ink-raised p-6 sm:p-10">
            <p className="text-sm font-semibold tracking-[0.12em] text-ink-muted uppercase">
              {contactPage.channels.phone}
            </p>
            <a
              href={business.phone.href}
              translate="no"
              className="mt-3 block font-heading text-[clamp(2.25rem,7vw,4.25rem)] leading-none font-extrabold tracking-tight whitespace-nowrap text-primary tabular-nums"
            >
              {business.phone.display}
            </a>
            <div className="mt-8 flex flex-col items-start gap-4">
              <CallButton prominent size="xl" className="w-full sm:w-auto">
                {hero.callCta}
              </CallButton>
              {business.whatsapp ? (
                <a
                  href={`https://wa.me/${phoneDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${linkClass} gap-2`}
                >
                  <MessageCircle aria-hidden="true" className="size-5 text-primary" />
                  {contactPage.channels.whatsapp}
                </a>
              ) : null}
              <ShareLocation labels={dictionary.shareLocation} />
            </div>
          </div>

          <dl className="grid content-start gap-3">
            {info.map(({ icon: Icon, title, body }) => (
              <div
                key={title}
                className="flex items-start gap-4 rounded-2xl border border-ink-foreground/10 p-5"
              >
                <span
                  aria-hidden="true"
                  className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"
                >
                  <Icon className="size-5" />
                </span>
                <div className="min-w-0">
                  <dt className="font-bold">{title}</dt>
                  <dd className="mt-1 text-ink-muted">{body}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

import { Clock, MapPin, MessageCircle, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { CallButton } from "@/components/call-button";
import { ShareLocation } from "@/components/share-location";
import { business, phoneDigits } from "@/lib/business";
import type { Dictionary } from "@/lib/i18n/dictionary";

interface InfoItem {
  icon: LucideIcon;
  title: string;
  body: ReactNode;
}

/** Dark top band of the contact page: the one phone number, front and centre. */
export function ContactHero({ dictionary }: { dictionary: Dictionary }) {
  const { contactPage, coverage, hero } = dictionary;
  const { address, email } = business;

  const addressLine = address
    ? `${address.street}, ${address.postalCode} ${address.city}`
    : null;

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
                  className="inline-flex min-h-11 items-center font-semibold text-ink-foreground underline underline-offset-4"
                >
                  {contactPage.base.mapLink}
                </a>
              </>
            ),
          },
        ]
      : []),
    {
      icon: MapPin,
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
    <section className="bg-ink text-ink-foreground">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <h1 className="text-4xl leading-[1.05] font-bold tracking-tight sm:text-5xl">
          {contactPage.title}
        </h1>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-muted">
          {contactPage.intro}
        </p>

        <div className="mt-10 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-3xl bg-ink-raised p-6 ring-1 ring-ink-foreground/10 sm:p-8">
            <p className="text-sm font-semibold text-ink-muted">
              {contactPage.channels.phone}
            </p>
            <a
              href={business.phone.href}
              className="mt-1 block font-heading text-4xl font-bold tracking-tight text-primary sm:text-5xl lg:text-6xl"
            >
              {business.phone.display}
            </a>
            <div className="mt-6 flex flex-col items-start gap-4">
              <CallButton prominent size="xl" className="w-full sm:w-auto">
                {hero.callCta}
              </CallButton>
              {business.whatsapp ? (
                <a
                  href={`https://wa.me/${phoneDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 font-semibold text-ink-foreground underline underline-offset-4"
                >
                  <MessageCircle aria-hidden="true" className="size-5 text-primary" />
                  {contactPage.channels.whatsapp}
                </a>
              ) : null}
              <ShareLocation labels={dictionary.shareLocation} />
            </div>

            {email ? (
              <div className="mt-8 border-t border-ink-foreground/10 pt-6">
                <p className="text-sm font-semibold text-ink-muted">
                  {contactPage.channels.email}
                </p>
                <a
                  href={`mailto:${email}`}
                  className="mt-1 inline-flex min-h-11 items-center text-xl font-semibold break-all underline underline-offset-4 sm:text-2xl"
                >
                  {email}
                </a>
              </div>
            ) : null}
          </div>

          <dl className="flex flex-col gap-6 rounded-3xl p-6 ring-1 ring-ink-foreground/10 sm:p-8">
            {info.map(({ icon: Icon, title, body }) => (
              <div key={title} className="flex items-start gap-4">
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-ink-raised text-primary"
                >
                  <Icon className="size-5" />
                </span>
                <div>
                  <dt className="font-semibold">{title}</dt>
                  <dd className="mt-1 text-ink-muted">{body}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div className="hazard-stripe h-2" aria-hidden="true" />
    </section>
  );
}

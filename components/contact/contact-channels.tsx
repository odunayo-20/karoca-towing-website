import {
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  MessagesSquare,
  Phone,
  type LucideIcon,
} from "lucide-react";

import { business } from "@/lib/business";
import type { Dictionary } from "@/lib/i18n/dictionary";

interface Channel {
  icon: LucideIcon;
  label: string;
  value: string;
  action: string;
  href: string;
  external?: boolean;
}

export function ContactChannels({ dictionary }: { dictionary: Dictionary }) {
  const { channels, base } = dictionary.contactPage;
  const { coverage } = dictionary;

  const items: Channel[] = [
    {
      icon: Phone,
      label: channels.mobile,
      value: business.phone.display,
      action: channels.callAction,
      href: business.phone.href,
    },
    {
      icon: Phone,
      label: channels.landline,
      value: business.landline.display,
      action: channels.callAction,
      href: business.landline.href,
    },
    {
      icon: MessageCircle,
      label: channels.whatsapp,
      value: business.phone.display,
      action: channels.messageAction,
      href: business.whatsappUrl,
      external: true,
    },
    {
      icon: MessagesSquare,
      label: channels.viber,
      value: business.phone.display,
      action: channels.messageAction,
      href: business.viberUrl,
    },
    ...(business.email
      ? [
          {
            icon: Mail,
            label: channels.email,
            value: business.email,
            action: channels.emailAction,
            href: `mailto:${business.email}`,
          },
        ]
      : []),
  ];

  const { address } = business;
  const addressLine = address
    ? `${address.street}, ${address.postalCode} ${address.city}`
    : null;

  return (
    <div className="flex flex-col gap-10">
      <div>
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {channels.title}
        </h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {items.map((item) => (
            <li key={`${item.label}-${item.href}`}>
              <a
                href={item.href}
                {...(item.external
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="flex h-full items-start gap-4 rounded-2xl border border-border p-4 transition-colors hover:border-ink hover:bg-muted"
              >
                <span
                  aria-hidden="true"
                  className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-ink text-primary"
                >
                  <item.icon className="size-5" />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="text-sm font-medium text-muted-foreground">
                    {item.label}
                  </span>
                  <span className="truncate text-lg font-bold">
                    {item.value}
                  </span>
                  <span className="mt-1 text-sm font-semibold underline underline-offset-4">
                    {item.action}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <dl className="grid gap-6 rounded-2xl bg-muted p-6 sm:grid-cols-2">
        {addressLine ? (
          <div className="flex items-start gap-3 sm:col-span-2">
            <MapPin aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
            <div>
              <dt className="font-semibold">{base.title}</dt>
              <dd className="mt-1 text-muted-foreground">
                <address className="not-italic">{addressLine}</address>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressLine)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex min-h-11 items-center font-semibold text-foreground underline underline-offset-4"
                >
                  {base.mapLink}
                </a>
              </dd>
            </div>
          </div>
        ) : null}
        <div className="flex items-start gap-3">
          <MapPin aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <div>
            <dt className="font-semibold">{coverage.title}</dt>
            <dd className="mt-1 text-muted-foreground">
              {coverage.text.replace("{city}", business.city)}
            </dd>
          </div>
        </div>
        {business.openAllHours ? (
          <div className="flex items-start gap-3">
            <Clock aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
            <div>
              <dt className="font-semibold">{coverage.hoursTitle}</dt>
              <dd className="mt-1 text-muted-foreground">
                {coverage.hoursText}
              </dd>
            </div>
          </div>
        ) : null}
      </dl>
    </div>
  );
}

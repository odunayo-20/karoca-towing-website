import { business, serviceKeys } from "@/lib/business";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { siteUrl } from "@/lib/seo";

interface LocalBusinessJsonLdProps {
  locale: Locale;
  dictionary: Dictionary;
}

/**
 * schema.org data for search engines, built only from `lib/business.ts`.
 * Optional facts (address, email, opening hours) appear once they are confirmed.
 */
export function LocalBusinessJsonLd({ locale, dictionary }: LocalBusinessJsonLdProps) {
  const absolute = (path: string) => new URL(path, siteUrl).toString();
  const { address, email, openAllHours } = business;

  const data = {
    "@context": "https://schema.org",
    "@type": "AutomotiveBusiness",
    "@id": absolute("/#business"),
    name: business.name,
    ...(business.legal
      ? {
          legalName: business.legal.name,
          taxID: business.legal.oib,
          ...(business.legal.vatRegistered
            ? { vatID: `HR${business.legal.oib}` }
            : {}),
          foundingDate: business.legal.registeredOn,
        }
      : {}),
    url: absolute(`/${locale}`),
    description: dictionary.meta.description.replace("{city}", business.city),
    telephone: business.phone.href.replace("tel:", ""),
    logo: absolute("/karoca-logo.png"),
    image: absolute("/karoca-logo.png"),
    address: {
      "@type": "PostalAddress",
      ...(address
        ? { streetAddress: address.street, postalCode: address.postalCode }
        : {}),
      addressLocality: address?.city ?? business.city,
      addressCountry: "HR",
    },
    ...(email ? { email } : {}),
    ...(openAllHours
      ? {
          openingHoursSpecification: {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: [
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday",
              "Sunday",
            ],
            opens: "00:00",
            closes: "23:59",
          },
        }
      : {}),
    makesOffer: serviceKeys.map((key) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: dictionary.services.items[key].title,
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      // Escaping "<" keeps the JSON from closing the script tag early.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

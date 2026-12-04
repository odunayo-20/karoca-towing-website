/**
 * Single source of truth for business facts shown on the website.
 *
 * Taken from Karoca Transporti's own public listing: trading name, city,
 * address, phone, email, services and "always open" hours.
 * STILL TO PROVIDE: the legal name and OIB (`legal`), the VAT rate
 * (`invoiceVat`), `googleReviewsUrl` and `facebookUrl`. They stay hidden or
 * switched off while null, and invoices cannot be printed until they are set.
 */

interface PhoneNumber {
  display: string;
  href: string;
}

interface Address {
  street: string;
  postalCode: string;
  city: string;
}

/** The registered sole proprietorship (obrt) behind the trading name. */
interface LegalEntity {
  /** Full registered name, exactly as in the business register. */
  name: string;
  /** Croatian personal identification number of the business. */
  oib: string;
  /** Registration date, ISO format. */
  registeredOn: string;
  vatRegistered: boolean;
}

/** How VAT appears on invoices. */
interface InvoiceVat {
  /** Percentage, for example the standard rate. */
  ratePercent: number;
  /** True when the prices staff enter already contain VAT. */
  pricesIncludeVat: boolean;
}

interface Business {
  /** Trading name shown across the site. */
  name: string;
  /** Registered entity; null until the business provides it. */
  legal: LegalEntity | null;
  city: string;
  /** The one public number: used by every call button. */
  phone: PhoneNumber;
  /** Public email address; hidden on the site while null. */
  email: string | null;
  /** Base address (yard/office); hidden on the site while null. */
  address: Address | null;
  /** Set to true only after round-the-clock availability is confirmed. */
  openAllHours: boolean;
  /** The public phone number can receive WhatsApp messages. */
  whatsapp: boolean;
  /** Facebook page; hidden on the site while null. */
  facebookUrl: string | null;
  /** Google Business Profile reviews link; hidden on the site while null. */
  googleReviewsUrl: string | null;
  /** Drivers take card payments on site. Until true, the request flow offers cash only. */
  cardOnSite: boolean;
  /** VAT on invoices; null until the accountant confirms it (see the value below). */
  invoiceVat: InvoiceVat | null;
}

export const business: Business = {
  name: "Karoca Transporti",
  legal: null,
  city: "Rijeka",
  // International format so visitors from abroad can dial it as shown.
  phone: { display: "+385 91 115 5566", href: "tel:+385911155566" },
  email: "karoca.transporti@gmail.com",
  address: { street: "Blažićevo B", postalCode: "51000", city: "Rijeka" },
  /** STILL TO CONFIRM with the accountant, once the legal entity is known. */
  invoiceVat: null,
  openAllHours: true,
  whatsapp: false,
  facebookUrl: null,
  googleReviewsUrl: null,
  // STILL TO CONFIRM with the owner before switching on.
  cardOnSite: false,
};

/** One-line postal address, e.g. "Blažićevo B, 51000 Rijeka". */
export function formatAddress({ street, postalCode, city }: Address): string {
  return `${street}, ${postalCode} ${city}`;
}

/** The phone number in international digits only, for SMS and WhatsApp links. */
export const phoneDigits = business.phone.href.replace(/\D/g, "");

export const serviceKeys = [
  "carTransport",
  "machineryTransport",
  "boatTransport",
  "repair",
  "trailerRental",
  "crane",
] as const;

export type ServiceKey = (typeof serviceKeys)[number];

/** URL segment of each service page, shared by every language. */
export const serviceSlugs = {
  carTransport: "car-transport",
  machineryTransport: "machinery-transport",
  boatTransport: "boat-transport",
  repair: "vehicle-repair",
  trailerRental: "trailer-rental",
  crane: "crane-services",
} as const satisfies Record<ServiceKey, string>;

export type ServiceSlug = (typeof serviceSlugs)[ServiceKey];

export function serviceKeyFromSlug(slug: string): ServiceKey | undefined {
  return serviceKeys.find((key) => serviceSlugs[key] === slug);
}

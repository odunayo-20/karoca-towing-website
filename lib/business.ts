/**
 * Single source of truth for business facts shown on the website.
 *
 * Confirmed by the business: city (Zadar) and the HAK partnership.
 * The business wants exactly one public phone number and one public email.
 * Chosen by the business as the main number (2026-11-30): 091 221 2599, also in the register.
 * STILL TO CONFIRM before publishing: round-the-clock availability
 * (see PROJECT_RULES.md §5).
 * Confirmed by the owner (2026-11-30): 091 221 2599 is on WhatsApp.
 * From the public business register (companywall.hr, checked 2026-11-30):
 * the legal name, OIB, registered address and registration date.
 * STILL TO PROVIDE: `email` and `googleReviewsUrl`. They stay hidden while null.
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
  legal: LegalEntity;
  city: string;
  /** The one public number: used by every call button. */
  phone: PhoneNumber;
  /** Public email address; hidden on the site while null. */
  email: string | null;
  /** Base address (yard/office); hidden on the site while null. */
  address: Address | null;
  /** Set to true only after round-the-clock availability is confirmed. */
  openAllHours: boolean;
  /** Partner of HAK (Croatian Auto Club) roadside assistance. */
  hakPartner: boolean;
  /** The public phone number can receive WhatsApp messages. */
  whatsapp: boolean;
  /** Google Business Profile reviews link; hidden on the site while null. */
  googleReviewsUrl: string | null;
  /** Drivers take card payments on site. Until true, the request flow offers cash only. */
  cardOnSite: boolean;
  /** VAT on invoices; null until the accountant confirms it (see the value below). */
  invoiceVat: InvoiceVat | null;
}

export const business: Business = {
  name: "Surać Towing",
  legal: {
    name: "SURAĆ, prijevoz, popravak i iznajmljivanje vozila, vl. Nedjeljko Surać",
    oib: "81893882950",
    registeredOn: "1996-12-12",
    vatRegistered: true,
  },
  city: "Zadar",
  // International format so visitors from abroad can dial it as shown.
  phone: { display: "+385 91 221 2599", href: "tel:+385912212599" },
  email: null,
  address: { street: "Murvica 57", postalCode: "23000", city: "Murvica" },
  /**
   * STILL TO CONFIRM with the accountant: the VAT rate and whether the prices
   * entered for jobs include VAT. The business is VAT-registered, so invoices
   * cannot be printed until this is set.
   */
  invoiceVat: null,
  openAllHours: false,
  hakPartner: true,
  whatsapp: true,
  googleReviewsUrl: null,
  // STILL TO CONFIRM with the owner before switching on.
  cardOnSite: false,
};

/** One-line postal address, e.g. "Murvica 57, 23000 Murvica". */
export function formatAddress({ street, postalCode, city }: Address): string {
  return `${street}, ${postalCode} ${city}`;
}

/** The phone number in international digits only, for SMS and WhatsApp links. */
export const phoneDigits = business.phone.href.replace(/\D/g, "");

export const serviceKeys = [
  "towing",
  "jumpStart",
  "tyreChange",
  "fuel",
  "lockout",
  "recovery",
] as const;

export type ServiceKey = (typeof serviceKeys)[number];

/** URL segment of each service page, shared by every language. */
export const serviceSlugs = {
  towing: "towing",
  jumpStart: "jump-start",
  tyreChange: "tyre-change",
  fuel: "fuel-delivery",
  lockout: "lockout",
  recovery: "recovery",
} as const satisfies Record<ServiceKey, string>;

export type ServiceSlug = (typeof serviceSlugs)[ServiceKey];

export function serviceKeyFromSlug(slug: string): ServiceKey | undefined {
  return serviceKeys.find((key) => serviceSlugs[key] === slug);
}

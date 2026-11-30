/**
 * Single source of truth for business facts shown on the website.
 *
 * Confirmed by the business: city (Zadar) and the HAK partnership.
 * The business wants exactly one public phone number and one public email.
 * Taken from the company truck, pending explicit confirmation: the phone number.
 * STILL TO CONFIRM before publishing: round-the-clock availability
 * (see PROJECT_RULES.md §5).
 * Confirmed by the owner: the phone number is on WhatsApp.
 * STILL TO PROVIDE: `email`, `address` and `googleReviewsUrl`. They stay hidden while null.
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

interface Business {
  name: string;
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
}

export const business: Business = {
  name: "Surać Towing",
  city: "Zadar",
  // International format so visitors from abroad can dial it as shown.
  phone: { display: "+385 98 212 599", href: "tel:+38598212599" },
  email: null,
  address: null,
  openAllHours: false,
  hakPartner: true,
  whatsapp: true,
  googleReviewsUrl: null,
};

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

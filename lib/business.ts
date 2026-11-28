/**
 * Single source of truth for business facts shown on the website.
 *
 * Confirmed by the business: city (Zadar), the HAK partnership, the landline,
 * and WhatsApp/Viber on the mobile number.
 * Taken from the company truck, pending explicit confirmation: the mobile number.
 * STILL TO CONFIRM before publishing: round-the-clock availability
 * (see PROJECT_RULES.md §5).
 * STILL TO PROVIDE: `email` and `address`. They stay hidden while null.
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
  /** Main number: used by every call button. */
  phone: PhoneNumber;
  landline: PhoneNumber;
  whatsappUrl: string;
  viberUrl: string;
  /** Public email address; hidden on the site while null. */
  email: string | null;
  /** Base address (yard/office); hidden on the site while null. */
  address: Address | null;
  /** Set to false if the business is not reachable around the clock. */
  openAllHours: boolean;
  /** Partner of HAK (Croatian Auto Club) roadside assistance. */
  hakPartner: boolean;
}

export const business: Business = {
  name: "Surać Towing",
  city: "Zadar",
  // International format so visitors from abroad can dial it as shown.
  phone: { display: "+385 98 212 599", href: "tel:+38598212599" },
  landline: { display: "+385 23 206 191", href: "tel:+38523206191" },
  whatsappUrl: "https://wa.me/38598212599",
  viberUrl: "viber://chat?number=%2B38598212599",
  email: null,
  address: null,
  openAllHours: true,
  hakPartner: true,
};

export const serviceKeys = [
  "towing",
  "jumpStart",
  "tyreChange",
  "fuel",
  "lockout",
  "recovery",
] as const;

export type ServiceKey = (typeof serviceKeys)[number];

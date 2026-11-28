/**
 * Single source of truth for business facts shown on the website.
 *
 * Confirmed by the business: city (Zadar) and the HAK partnership.
 * Taken from the company truck, pending explicit confirmation: the phone number.
 * STILL TO CONFIRM before publishing: round-the-clock availability
 * (see PROJECT_RULES.md §5).
 */
export const business = {
  name: "Surać Towing",
  city: "Zadar",
  phone: {
    // International format so visitors from abroad can dial it as shown.
    display: "+385 98 212 599",
    href: "tel:+38598212599",
  },
  /** Set to false if the business is not reachable around the clock. */
  openAllHours: true,
  /** Partner of HAK (Croatian Auto Club) roadside assistance. */
  hakPartner: true,
} as const;

export const serviceKeys = [
  "towing",
  "jumpStart",
  "tyreChange",
  "fuel",
  "lockout",
  "recovery",
] as const;

export type ServiceKey = (typeof serviceKeys)[number];

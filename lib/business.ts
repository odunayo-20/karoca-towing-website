/**
 * Single source of truth for business facts shown on the website.
 *
 * TEMPORARY VALUES: the phone number, city and opening hours below are
 * stand-ins chosen during development. They MUST be replaced with the real
 * business details before the site is published (see PROJECT_RULES.md §5).
 */
export const business = {
  name: "Surać Towing",
  city: "Zagreb",
  phone: {
    display: "+385 99 000 0000",
    href: "tel:+385990000000",
  },
  /** Set to false if the business is not reachable around the clock. */
  openAllHours: true,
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

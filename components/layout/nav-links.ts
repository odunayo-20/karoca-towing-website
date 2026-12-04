import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";

import type { NavLink } from "./mobile-nav";

/**
 * The site's main pages, shared by the header, mobile menu and footer.
 * Booking comes last and is flagged `accent`, so it stands out from the plain pages.
 */
export function getNavLinks(
  locale: Locale,
  nav: Dictionary["nav"],
  bookingLabel: string,
): NavLink[] {
  return [
    { href: `/${locale}/services`, label: nav.services },
    { href: `/${locale}/how-it-works`, label: nav.howItWorks },
    { href: `/${locale}/gallery`, label: nav.gallery },
    { href: `/${locale}/about`, label: nav.about },
    { href: `/${locale}/help`, label: nav.help },
    { href: `/${locale}/contact`, label: nav.contact },
    { href: `/${locale}/booking`, label: bookingLabel, accent: true },
  ];
}

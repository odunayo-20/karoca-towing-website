import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";

import type { NavLink } from "./mobile-nav";

/** The site's main pages, shared by the header, mobile menu and footer. */
export function getNavLinks(locale: Locale, nav: Dictionary["nav"]): NavLink[] {
  return [
    { href: `/${locale}/services`, label: nav.services },
    { href: `/${locale}/how-it-works`, label: nav.howItWorks },
    { href: `/${locale}/gallery`, label: nav.gallery },
    { href: `/${locale}/about`, label: nav.about },
    { href: `/${locale}/help`, label: nav.help },
    { href: `/${locale}/contact`, label: nav.contact },
  ];
}

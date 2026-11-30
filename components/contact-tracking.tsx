"use client";

import { track } from "@vercel/analytics";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Contact links worth counting, matched by their href. */
const trackedLinks = [
  { selector: 'a[href^="tel:"]', event: "Call" },
  { selector: 'a[href^="sms:"]', event: "SMS" },
  { selector: 'a[href^="https://wa.me/"]', event: "WhatsApp" },
] as const;

/**
 * Records an event in Vercel Analytics whenever a visitor taps a phone,
 * SMS or WhatsApp link anywhere on the site.
 */
export function ContactTracking() {
  const pathname = usePathname();

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      for (const { selector, event: name } of trackedLinks) {
        if (event.target.closest(selector)) {
          track(name, { path: pathname });
          return;
        }
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [pathname]);

  return null;
}

"use client";

import { useReportWebVitals } from "next/web-vitals";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { trackEvent } from "@/lib/analytics";

/** Contact links worth counting, matched by their href. */
const contactLinks = [
  { selector: 'a[href^="tel:"]', kind: "call" },
  { selector: 'a[href^="sms:"]', kind: "sms" },
  { selector: 'a[href^="https://wa.me/"]', kind: "whatsapp" },
] as const;

const device = () => (window.innerWidth < 768 ? "mobile" : "desktop");

/** The site the visitor came from, only on the first page of a visit. */
function referrerHost(): string {
  const host = URL.parse(document.referrer)?.hostname.replace(/^www\./, "");
  return host && host !== location.hostname.replace(/^www\./, "") ? host : "direct";
}

/** Reported once per metric by the browser. Layout shift is a small decimal, so it is stored in thousandths. */
function reportVital({ name, value, rating }: { name: string; value: number; rating: string }) {
  trackEvent("Web vital", { metric: name, value: Math.round(name === "CLS" ? value * 1000 : value), rating, device: device() });
}

/**
 * Records page views, taps on phone, SMS and WhatsApp links, and real loading
 * speed, all to our own server through `trackEvent`.
 */
export function AnalyticsTracker() {
  const pathname = usePathname();
  useReportWebVitals(reportVital);

  useEffect(() => {
    let first = false;
    try {
      first = sessionStorage.getItem("towSeen") === null;
      sessionStorage.setItem("towSeen", "1");
    } catch {
      // Storage blocked: every page view is then counted without a source.
    }
    trackEvent("Page view", first ? { from: referrerHost(), device: device() } : { device: device() });
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      for (const { selector, kind } of contactLinks) {
        if (event.target.closest(selector)) {
          trackEvent("Contact tapped", { kind });
          return;
        }
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}

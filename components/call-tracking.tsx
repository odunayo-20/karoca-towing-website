"use client";

import { track } from "@vercel/analytics";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Records a "Call" event in Vercel Analytics whenever a phone link is tapped,
 * including links that are not CallButtons (footer, contact page).
 */
export function CallTracking() {
  const pathname = usePathname();

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      if (!event.target.closest('a[href^="tel:"]')) return;
      track("Call", { path: pathname });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [pathname]);

  return null;
}

"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { CALL_CTA_ATTRIBUTE, CallButton } from "@/components/call-button";
import { business } from "@/lib/business";
import { cn } from "@/lib/utils";

/**
 * Pages whose own buttons sit at the bottom of the screen, where the bar would
 * cover them. The sticky header's call button stays in reach there.
 */
const pagesWithoutBar = ["/request"];

/** Phone-only call bar, shown while no prominent call button is on screen. */
export function MobileCallBar({ label }: { label: string }) {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const allowed = !pagesWithoutBar.some((page) => pathname.endsWith(page));

  useEffect(() => {
    if (!allowed) return;
    const targets = document.querySelectorAll(`[${CALL_CTA_ATTRIBUTE}]`);
    const onScreen = new Set<Element>();

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) onScreen.add(entry.target);
        else onScreen.delete(entry.target);
      }
      setVisible(onScreen.size === 0);
    });
    targets.forEach((target) => observer.observe(target));

    return () => {
      observer.disconnect();
      setVisible(false);
    };
  }, [pathname, allowed]);

  return (
    <div
      inert={!visible}
      className={cn(
        "pb-safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-ink-foreground/10 bg-ink px-4 pt-3 motion-safe:transition-transform motion-safe:duration-200 lg:hidden",
        visible ? "translate-y-0" : "translate-y-full",
      )}
    >
      <CallButton size="xl" className="w-full">
        {label}
        <span className="font-bold">{business.phone.display}</span>
      </CallButton>
    </div>
  );
}

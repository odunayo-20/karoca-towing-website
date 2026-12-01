"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useAdminT } from "@/lib/admin/i18n/provider";

/**
 * Re-reads the page's data every few seconds while the tab is visible, so lists
 * and maps show new jobs without a manual reload.
 */
export function AutoRefresh({ seconds = 20 }: { seconds?: number }) {
  const t = useAdminT();
  const router = useRouter();

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, seconds * 1000);
    return () => clearInterval(timer);
  }, [router, seconds]);

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
      <span aria-hidden="true" className="size-2 rounded-full bg-green-600 motion-safe:animate-pulse" />
      {t.shell.live}
    </span>
  );
}

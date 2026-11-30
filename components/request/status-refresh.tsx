"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Re-reads the status every 20 seconds while the tab is visible, until the job is finished. */
export function StatusRefresh({ active, label }: { active: boolean; label: string }) {
  const router = useRouter();

  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 20000);
    return () => clearInterval(timer);
  }, [active, router]);

  return active ? <p className="text-sm text-muted-foreground">{label}</p> : null;
}

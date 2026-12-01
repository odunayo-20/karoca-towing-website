"use client";

import { type JobStatus } from "@/lib/admin/options";
import { statusTone, type Tone } from "@/lib/admin/format";
import { useAdminT } from "@/lib/admin/i18n/provider";
import { cn } from "@/lib/utils";

export const toneClass: Record<Tone, string> = {
  amber: "bg-amber-soft text-ink",
  blue: "bg-blue-100 text-blue-900",
  green: "bg-green-100 text-green-900",
  red: "bg-destructive/10 text-destructive",
  grey: "bg-muted text-muted-foreground",
};

/** A small coloured label; the text always says the status, so colour is never the only cue. */
export function Pill({ tone, children, className }: { tone: Tone; children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        toneClass[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status, late = false }: { status: JobStatus; late?: boolean }) {
  const t = useAdminT();
  return late ? (
    <Pill tone="red">{t.shell.late}</Pill>
  ) : (
    <Pill tone={statusTone[status]}>{t.common.status[status]}</Pill>
  );
}

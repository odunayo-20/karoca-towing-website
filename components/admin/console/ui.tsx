import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import type { ReactNode } from "react";

import { fill } from "@/lib/admin/i18n/config";
import { getAdminI18n } from "@/lib/admin/i18n/server";
import { cn } from "@/lib/utils";

/** A bordered surface; the building block of every console screen. */
export function Panel({
  title,
  description,
  action,
  children,
  className,
  bodyClassName,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("flex flex-col rounded-xl border border-border bg-background", className)}>
      {title ? (
        <header className="flex items-start justify-between gap-3 border-b border-border px-4 py-3">
          <div>
            <h2 className="text-sm font-semibold">{title}</h2>
            {description ? <p className="mt-0.5 text-xs text-muted-foreground">{description}</p> : null}
          </div>
          {action}
        </header>
      ) : null}
      <div className={cn("min-h-0 flex-1", bodyClassName)}>{children}</div>
    </section>
  );
}

/** Change against a previous period; the arrow and words carry the meaning, not only the colour. */
export async function Delta({
  current,
  previous,
  label,
  goodWhen = "up",
}: {
  current: number;
  previous: number;
  label: string;
  goodWhen?: "up" | "down";
}) {
  const { t } = await getAdminI18n();
  if (previous === 0 && current === 0) {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
        <Minus aria-hidden="true" className="size-3" />
        {fill(t.shell.delta.noChange, { label })}
      </span>
    );
  }
  const change = previous === 0 ? null : Math.round(((current - previous) / previous) * 100);
  const up = current >= previous;
  const good = current === previous ? null : up === (goodWhen === "up");
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-xs font-medium",
        good === null ? "text-muted-foreground" : good ? "text-green-700" : "text-destructive",
      )}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      {change === null
        ? fill(t.shell.delta.versusZero, { current, label })
        : fill(up ? t.shell.delta.up : t.shell.delta.down, { percent: Math.abs(change), label })}
    </span>
  );
}

/** One headline number with context underneath. */
export function Stat({
  label,
  value,
  footer,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  footer?: ReactNode;
  tone?: "default" | "alert";
}) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-border bg-background p-4">
      <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</dt>
      <dd className={cn("text-2xl font-semibold tracking-tight tabular-nums", tone === "alert" && "text-destructive")}>
        {value}
      </dd>
      {footer ? <dd className="text-xs text-muted-foreground">{footer}</dd> : null}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-1 px-6 py-10 text-center">
      <p className="text-sm font-medium">{title}</p>
      {children ? <p className="max-w-sm text-sm text-muted-foreground">{children}</p> : null}
    </div>
  );
}

/** A coloured dot with a word beside it, for status columns. */
export function StatusDot({ tone, children }: { tone: "amber" | "blue" | "green" | "red" | "grey"; children: ReactNode }) {
  const dot = {
    amber: "bg-primary",
    blue: "bg-blue-600",
    green: "bg-green-600",
    red: "bg-destructive",
    grey: "bg-muted-foreground",
  }[tone];
  return (
    <span className="inline-flex items-center gap-2 text-sm whitespace-nowrap">
      <span aria-hidden="true" className={cn("size-2 rounded-full", dot)} />
      {children}
    </span>
  );
}

"use client";

import type { LucideIcon } from "lucide-react";
import type { UseFormRegisterReturn } from "react-hook-form";

import { cn } from "@/lib/utils";

export interface Choice<Value extends string> {
  value: Value;
  label: string;
  description?: string;
  icon?: LucideIcon;
}

interface ChoiceTilesProps<Value extends string> {
  id: string;
  legend: string;
  choices: Choice<Value>[];
  /** From react-hook-form's `register`, shared by every radio in the group. */
  registration: UseFormRegisterReturn;
  error?: string | null;
  /** Compact tiles with the icon above the label, for short labels. */
  stacked?: boolean;
  /** For screen readers only, when a visible heading already names the group. */
  hideLegend?: boolean;
  className?: string;
}

/** A radio group drawn as large tiles that are easy to hit on a phone. */
export function ChoiceTiles<Value extends string>({
  id,
  legend,
  choices,
  registration,
  error,
  stacked = false,
  hideLegend = false,
  className,
}: ChoiceTilesProps<Value>) {
  const errorId = `${id}-error`;

  return (
    <fieldset aria-describedby={error ? errorId : undefined} className="flex flex-col gap-3">
      <legend className={hideLegend ? "sr-only" : "mb-3 text-base font-semibold"}>{legend}</legend>
      <div className={cn("grid gap-2", className)}>
        {choices.map(({ value, label, description, icon: Icon }) => (
          <label
            key={value}
            className={cn(
              "flex cursor-pointer rounded-xl border-2 border-border bg-background font-semibold transition-colors",
              "hover:border-ink/40 has-checked:border-ink has-checked:bg-amber-soft",
              "has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
              stacked
                ? "min-h-20 flex-col items-center justify-center gap-1.5 p-2 text-center text-sm"
                : "min-h-14 items-center gap-3 px-3 py-2 text-base",
            )}
          >
            <input
              type="radio"
              value={value}
              className="sr-only"
              {...registration}
            />
            {Icon ? <Icon aria-hidden="true" className={stacked ? "size-6" : "size-5 shrink-0"} /> : null}
            <span className="flex flex-col leading-tight">
              {label}
              {description ? (
                <span className="mt-0.5 text-sm font-normal text-muted-foreground">
                  {description}
                </span>
              ) : null}
            </span>
          </label>
        ))}
      </div>
      {error ? (
        <p id={errorId} className="text-sm font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

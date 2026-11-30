import { cn } from "@/lib/utils";

interface StepProgressProps {
  /** 1-based. */
  current: number;
  total: number;
  /** Contains `{current}` and `{total}` placeholders. */
  label: string;
}

/** Segmented bar with "Step 2 of 5" for screen readers and sighted users alike. */
export function StepProgress({ current, total, label }: StepProgressProps) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-semibold text-muted-foreground">
        {label.replace("{current}", String(current)).replace("{total}", String(total))}
      </p>
      <div aria-hidden="true" className="flex gap-1.5">
        {Array.from({ length: total }, (_, index) => (
          <span
            key={index}
            className={cn("h-1.5 flex-1 rounded-full", index < current ? "bg-ink" : "bg-border")}
          />
        ))}
      </div>
    </div>
  );
}

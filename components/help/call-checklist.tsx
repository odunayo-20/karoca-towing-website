import { Check } from "lucide-react";

import type { Dictionary } from "@/lib/i18n/dictionary";
import { cn } from "@/lib/utils";

interface CallChecklistProps {
  dictionary: Dictionary;
  /** "light" for pages where a dark band sits directly above (the page header). */
  tone?: "dark" | "light";
}

export function CallChecklist({ dictionary, tone = "dark" }: CallChecklistProps) {
  const { checklist } = dictionary.helpPage;
  const dark = tone === "dark";

  return (
    <section
      className={cn(
        dark ? "bg-ink text-ink-foreground" : "bg-muted text-foreground",
      )}
    >
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.4fr] lg:gap-20 lg:py-24">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            {checklist.title}
          </h2>
          <p
            className={cn(
              "mt-5 max-w-md text-lg leading-relaxed",
              dark ? "text-ink-muted" : "text-muted-foreground",
            )}
          >
            {checklist.intro}
          </p>
        </div>

        <ol className="flex flex-col gap-3">
          {checklist.items.map((item, index) => (
            <li
              key={item}
              className={cn(
                "reveal flex items-center gap-4 rounded-2xl border p-5 text-lg",
                dark
                  ? "border-ink-foreground/10 bg-ink-raised"
                  : "border-ink/15 bg-background",
              )}
            >
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"
              >
                <Check className="size-5" strokeWidth={3} />
              </span>
              <span className="flex-1">{item}</span>
              <span
                aria-hidden="true"
                className={cn(
                  "font-heading text-3xl leading-none font-extrabold tabular-nums",
                  dark ? "text-ink-foreground/10" : "text-ink/10",
                )}
              >
                {String(index + 1).padStart(2, "0")}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

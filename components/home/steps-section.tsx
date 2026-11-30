import {
  ClipboardCheck,
  PhoneCall,
  TriangleAlert,
  Truck,
  type LucideIcon,
} from "lucide-react";

import type { Dictionary } from "@/lib/i18n/dictionary";

/** One icon per step, in the same order as `steps.items`. */
const stepIcons: readonly LucideIcon[] = [PhoneCall, ClipboardCheck, Truck];

export function StepsSection({ dictionary }: { dictionary: Dictionary }) {
  const { steps } = dictionary;

  return (
    <section
      id="how-it-works"
      className="scroll-mt-16 border-t border-border bg-background"
    >
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:py-24">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <span
              aria-hidden="true"
              className="block h-1 w-12 rounded-full bg-primary"
            />
            <h2 className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl">
              {steps.title}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">{steps.intro}</p>

            <aside className="reveal mt-10 rounded-2xl bg-ink p-6 text-ink-foreground">
              <div className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <TriangleAlert aria-hidden="true" className="size-5" />
                </span>
                <h3 className="text-lg font-semibold">{steps.safety.title}</h3>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-ink-muted">
                {steps.safety.text}
              </p>
            </aside>
          </div>
        </div>

        <ol className="lg:col-span-7">
          {steps.items.map((item, index) => {
            const Icon = stepIcons[index] ?? Truck;
            const isLast = index === steps.items.length - 1;
            return (
              <li
                key={item.title}
                className="reveal relative grid grid-cols-[auto_1fr] gap-x-6"
              >
                <div className="flex flex-col items-center">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-ink text-primary ring-8 ring-background">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  {!isLast && (
                    <span
                      aria-hidden="true"
                      className="w-px flex-1 bg-border"
                    />
                  )}
                </div>

                <div className={isLast ? "pt-1" : "pt-1 pb-12"}>
                  <span
                    aria-hidden="true"
                    className="text-xs font-semibold tracking-widest text-muted-foreground tabular-nums"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-1 text-xl font-semibold tracking-tight">
                    {item.title}
                  </h3>
                  <p className="mt-2 max-w-md leading-relaxed text-muted-foreground">
                    {item.text}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

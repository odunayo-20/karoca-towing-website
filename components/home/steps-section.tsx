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

/**
 * The process drawn as a route: three waypoints on a dashed road, the last one
 * (the driver arriving) filled in the brand colour. Horizontal from `md`, vertical below.
 */
export function StepsSection({ dictionary }: { dictionary: Dictionary }) {
  const { steps } = dictionary;

  return (
    <section
      id="how-it-works"
      className="scroll-mt-16 bg-muted"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <header className="grid gap-4 md:grid-cols-2 md:items-end md:gap-12">
          <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            {steps.title}
          </h2>
          <p className="text-lg text-muted-foreground md:max-w-sm md:justify-self-end">
            {steps.intro}
          </p>
        </header>

        <ol className="relative mt-14 grid gap-12 md:grid-cols-3 md:gap-8">
          {/* The road: runs through the centre of every waypoint. */}
          <span
            aria-hidden="true"
            className="absolute top-7 bottom-7 left-7 border-l-2 border-dashed border-ink/30 md:inset-x-7 md:top-7 md:bottom-auto md:left-auto md:border-t-2 md:border-l-0"
          />

          {steps.items.map((item, index) => {
            const Icon = stepIcons[index] ?? Truck;
            const isLast = index === steps.items.length - 1;
            return (
              <li
                key={item.title}
                className="reveal relative grid grid-cols-[3.5rem_1fr] gap-x-5 md:block"
              >
                <span
                  className={`relative flex size-14 items-center justify-center rounded-full border-2 border-ink ${
                    isLast
                      ? "bg-primary text-ink"
                      : "bg-background text-ink"
                  }`}
                >
                  <Icon aria-hidden="true" className="size-6" />
                </span>

                <div className="md:mt-6">
                  <span
                    aria-hidden="true"
                    className="font-heading text-6xl leading-none font-extrabold text-ink/10 tabular-nums md:text-7xl"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-2 text-2xl font-bold tracking-tight">
                    {item.title}
                  </h3>
                  <p className="mt-2 max-w-xs leading-relaxed text-muted-foreground">
                    {item.text}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>

        {/* Roadside advisory, in the style of a warning sign. */}
        <aside className="reveal mt-16 flex overflow-hidden border-2 border-ink bg-background">
          <span
            aria-hidden="true"
            className="hazard-stripe w-3 shrink-0 sm:w-5"
          />
          <div className="flex flex-1 flex-col gap-3 p-5 sm:flex-row sm:items-start sm:gap-5 sm:p-7">
            <TriangleAlert
              aria-hidden="true"
              className="size-9 shrink-0 text-ink"
              strokeWidth={1.5}
            />
            <div className="max-w-3xl">
              <h3 className="text-xl font-bold tracking-tight">
                {steps.safety.title}
              </h3>
              <p className="mt-1.5 leading-relaxed text-muted-foreground">
                {steps.safety.text}
              </p>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

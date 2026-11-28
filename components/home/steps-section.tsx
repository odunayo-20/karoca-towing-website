import { TriangleAlert } from "lucide-react";

import type { Dictionary } from "@/lib/i18n/dictionary";

export function StepsSection({ dictionary }: { dictionary: Dictionary }) {
  const { steps } = dictionary;

  return (
    <section id="how-it-works" className="scroll-mt-16 bg-amber-soft">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {steps.title}
        </h2>
        <p className="mt-3 text-lg text-muted-foreground">{steps.intro}</p>

        <ol className="mt-10 grid gap-8 md:grid-cols-3">
          {steps.items.map((item, index) => (
            <li key={item.title} className="reveal border-t-4 border-ink pt-4">
              <span
                aria-hidden="true"
                className="font-heading text-5xl leading-none font-bold"
              >
                {index + 1}
              </span>
              <h3 className="mt-3 text-xl font-semibold">{item.title}</h3>
              <p className="mt-1 text-muted-foreground">{item.text}</p>
            </li>
          ))}
        </ol>

        <aside className="reveal mt-12 flex items-start gap-4 rounded-2xl border-l-8 border-ink bg-background p-5 sm:p-6">
          <TriangleAlert
            aria-hidden="true"
            className="mt-0.5 size-6 shrink-0"
          />
          <div>
            <h3 className="text-lg font-semibold">{steps.safety.title}</h3>
            <p className="mt-1 max-w-3xl text-muted-foreground">
              {steps.safety.text}
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}

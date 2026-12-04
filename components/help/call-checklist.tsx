import { Check } from "lucide-react";

import type { Dictionary } from "@/lib/i18n/dictionary";

export function CallChecklist({ dictionary }: { dictionary: Dictionary }) {
  const { checklist } = dictionary.helpPage;

  return (
    <section className="bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.4fr] lg:gap-20 lg:py-24">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            {checklist.title}
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-ink-muted">
            {checklist.intro}
          </p>
        </div>

        <ol className="flex flex-col gap-3">
          {checklist.items.map((item, index) => (
            <li
              key={item}
              className="reveal flex items-center gap-4 rounded-2xl border border-ink-foreground/10 bg-ink-raised p-5 text-lg"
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
                className="font-heading text-3xl leading-none font-extrabold text-ink-foreground/10 tabular-nums"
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

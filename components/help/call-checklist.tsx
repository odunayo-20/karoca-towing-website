import { CircleCheck } from "lucide-react";

import type { Dictionary } from "@/lib/i18n/dictionary";

export function CallChecklist({ dictionary }: { dictionary: Dictionary }) {
  const { checklist } = dictionary.helpPage;

  return (
    <section className="bg-amber-soft">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1.6fr] lg:gap-16 lg:py-20">
        <div>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {checklist.title}
          </h2>
          <p className="mt-3 text-lg text-muted-foreground">
            {checklist.intro}
          </p>
        </div>

        <ul className="flex flex-col gap-4">
          {checklist.items.map((item) => (
            <li
              key={item}
              className="reveal flex items-start gap-3 rounded-2xl bg-background p-4 text-lg"
            >
              <CircleCheck
                aria-hidden="true"
                className="mt-1 size-5 shrink-0"
              />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

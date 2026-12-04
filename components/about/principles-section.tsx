import { principleIcons, visiblePrincipleKeys } from "@/components/principles";
import type { Dictionary } from "@/lib/i18n/dictionary";

export function PrinciplesSection({ dictionary }: { dictionary: Dictionary }) {
  const { principles } = dictionary.aboutPage;

  return (
    <section className="bg-ink text-ink-foreground">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <header className="max-w-2xl">
          <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            {principles.title}
          </h2>
          <p className="mt-4 text-lg text-ink-muted">{principles.intro}</p>
        </header>

        <ul className="mt-12 grid gap-5 md:grid-cols-2">
          {visiblePrincipleKeys.map((key, index) => {
            const Icon = principleIcons[key];
            const item = principles.items[key];
            return (
              <li
                key={key}
                className="reveal flex flex-col gap-8 rounded-2xl border border-ink-foreground/10 bg-ink-raised p-7 sm:p-9"
              >
                <div className="flex items-start justify-between">
                  <span
                    aria-hidden="true"
                    className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground"
                  >
                    <Icon className="size-6" />
                  </span>
                  <span
                    aria-hidden="true"
                    className="font-heading text-5xl leading-none font-extrabold text-ink-foreground/10 tabular-nums"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <div>
                  <h3 className="text-2xl font-bold tracking-tight">
                    {item.title}
                  </h3>
                  <p className="mt-2 leading-relaxed text-ink-muted">
                    {item.text}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

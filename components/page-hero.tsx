interface PageHeroProps {
  eyebrow: string;
  title: string;
  intro: string;
}

/** Inner-page header: eyebrow, large title and intro on a dark, amber-lit ground. */
export function PageHero({ eyebrow, title, intro }: PageHeroProps) {
  return (
    <section
      className="bg-ink text-ink-foreground"
      style={{
        backgroundImage:
          "radial-gradient(120% 140% at 90% 0%, color-mix(in oklab, var(--primary) 22%, var(--ink)) 0%, var(--ink) 60%)",
      }}
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 pt-16 pb-12 sm:px-6 lg:pt-20 lg:pb-14">
        <p className="text-sm font-semibold tracking-[0.12em] text-primary uppercase">
          {eyebrow}
        </p>
        <h1 className="text-balance text-5xl leading-[0.95] font-extrabold tracking-tight sm:text-7xl lg:text-8xl">
          {title}
        </h1>
        <p className="max-w-xl text-lg leading-relaxed text-ink-muted">
          {intro}
        </p>
      </div>
    </section>
  );
}

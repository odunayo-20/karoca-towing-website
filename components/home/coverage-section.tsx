import { LiveDot } from "@/components/live-dot";
import { business } from "@/lib/business";
import type { Dictionary } from "@/lib/i18n/dictionary";

/** Rijeka, for the map-style readout. */
const COORDINATES = "45.3271° N · 14.4422° E";

const RINGS = [60, 110, 160, 210] as const;

/**
 * Coverage as a radar plot centred on the base. The rings carry no distances on
 * purpose: the real service area is confirmed by phone, so the graphic only
 * says "we start here".
 */
export function CoverageSection({ dictionary }: { dictionary: Dictionary }) {
  const { coverage, aboutPage } = dictionary;

  return (
    <section
      id="coverage"
      className="relative isolate scroll-mt-16 overflow-hidden bg-ink text-ink-foreground"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-20 lg:py-24">
        <div className="max-w-lg">
          <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            {coverage.title}
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-ink-muted">
            {coverage.text.replace("{city}", business.city)}
          </p>

          <dl className="mt-10 divide-y divide-ink-foreground/15 border-y border-ink-foreground/15">
            <div className="flex items-center justify-between gap-6 py-4">
              <dt className="text-sm tracking-widest text-ink-muted uppercase">
                {business.city}
              </dt>
              <dd className="font-mono text-sm tabular-nums">{COORDINATES}</dd>
            </div>
            <div className="flex items-start justify-between gap-6 py-4">
              <dt className="flex items-center gap-2.5 text-sm tracking-widest text-primary uppercase">
                <LiveDot />
                {business.openAllHours
                  ? aboutPage.principles.items.available.title
                  : coverage.availabilityTitle}
              </dt>
              <dd className="max-w-52 text-right text-sm text-ink-muted">
                {coverage.availabilityText}
              </dd>
            </div>
          </dl>
        </div>

        <div className="reveal relative mx-auto aspect-square w-full max-w-md">
          <svg
            viewBox="-230 -230 460 460"
            aria-hidden="true"
            className="size-full"
          >
            {RINGS.map((r, i) => (
              <circle
                key={r}
                r={r}
                fill="none"
                stroke="currentColor"
                strokeWidth={1}
                strokeDasharray={i === RINGS.length - 1 ? undefined : "2 6"}
                className="text-ink-foreground/35"
              />
            ))}
            <path
              d="M-225 0H225M0 -225V225"
              stroke="currentColor"
              strokeWidth={1}
              className="text-ink-foreground/15"
            />
            <circle r={14} className="fill-primary/25" />
            <circle r={6} className="fill-primary" />
          </svg>

          {/* A slow sweep, like a radar; skipped when motion is reduced. */}
          <span
            aria-hidden="true"
            className="absolute inset-[2.5%] rounded-full opacity-60 motion-safe:animate-[radar-sweep_8s_linear_infinite]"
            style={{
              background:
                "conic-gradient(from 0deg, transparent 0deg, transparent 300deg, color-mix(in oklab, var(--primary) 45%, transparent) 360deg)",
            }}
          />

          <span className="absolute top-1/2 left-1/2 mt-5 -translate-x-1/2 font-heading text-2xl font-extrabold tracking-widest uppercase">
            {business.city}
          </span>
        </div>
      </div>
    </section>
  );
}

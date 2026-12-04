"use client";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";

import { cn } from "@/lib/utils";

const SLIDE_MS = 6000;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const prefersReducedMotion = () => window.matchMedia(REDUCED_MOTION).matches;

export interface HeroSlide {
  id: string;
  image: StaticImageData;
  alt: string;
}

interface HeroSlideshowProps {
  slides: readonly HeroSlide[];
  labels: {
    label: string;
    pause: string;
    play: string;
    previous: string;
    next: string;
    /** Contains a `{number}` placeholder. */
    goTo: string;
  };
}

const controlClass =
  "flex size-11 items-center justify-center rounded-full border border-ink-foreground/30 bg-ink/70 text-ink-foreground transition-colors hover:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

/**
 * Full-width photos that cross-fade behind the hero text, with a pause and play
 * button, previous and next buttons and one dot per photo. It starts paused for
 * visitors who ask for reduced motion. Fill the nearest positioned parent.
 */
export function HeroSlideshow({ slides, labels }: HeroSlideshowProps) {
  const [active, setActive] = useState(0);
  const reducedMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    prefersReducedMotion,
    () => false,
  );
  // null until the visitor presses the button; then their choice wins.
  const [chosen, setChosen] = useState<boolean | null>(null);
  const playing = chosen ?? !reducedMotion;

  const count = slides.length;
  const step = (by: number) => setActive((current) => (current + by + count) % count);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(
      () => setActive((current) => (current + 1) % count),
      SLIDE_MS,
    );
    return () => window.clearInterval(timer);
    // `active` restarts the timer after a manual change.
  }, [playing, active, count]);

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label={labels.label}
      className="absolute inset-0"
    >
      <div aria-live={playing ? "off" : "polite"} className="absolute inset-0">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} / ${slides.length}`}
            aria-hidden={index !== active}
            className={cn(
              "absolute inset-0 transition-opacity duration-1000 motion-reduce:transition-none",
              index === active ? "opacity-100" : "opacity-0",
            )}
          >
            <Image
              src={slide.image}
              alt={slide.alt}
              fill
              priority={index === 0}
              placeholder="blur"
              sizes="100vw"
              className="object-cover"
            />
          </div>
        ))}
      </div>

      {/* Keeps the text readable: solid on the text side, clearing towards the photo. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-ink/85 via-ink/70 to-ink/90 lg:bg-gradient-to-r lg:from-ink lg:via-ink/80 lg:to-ink/10"
      />

      <div className="absolute inset-x-0 bottom-0 mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 pb-6 sm:px-6">
        <div className="flex items-center">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActive(index)}
              aria-label={labels.goTo.replace("{number}", String(index + 1))}
              aria-current={index === active}
              className="group flex h-11 w-11 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-[-6px] focus-visible:outline-primary"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  index === active
                    ? "w-10 bg-primary"
                    : "w-7 bg-ink-foreground/50 group-hover:bg-ink-foreground",
                )}
              />
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setChosen(!playing)}
            aria-label={playing ? labels.pause : labels.play}
            className={controlClass}
          >
            {playing ? (
              <Pause aria-hidden="true" className="size-5" />
            ) : (
              <Play aria-hidden="true" className="size-5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label={labels.previous}
            className={controlClass}
          >
            <ChevronLeft aria-hidden="true" className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label={labels.next}
            className={controlClass}
          >
            <ChevronRight aria-hidden="true" className="size-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

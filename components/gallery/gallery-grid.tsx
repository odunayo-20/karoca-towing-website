"use client";

import { ChevronLeft, ChevronRight, MapPin, Maximize2, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  galleryCategories,
  galleryPhotos,
  type GalleryCategory,
} from "@/lib/gallery";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { cn } from "@/lib/utils";

interface GalleryGridProps {
  gallery: Dictionary["gallery"];
}

/** Filterable bento photo gallery with an accessible keyboard-navigable lightbox. */
export function GalleryGrid({ gallery }: GalleryGridProps) {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>("all");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const visiblePhotos = useMemo(() => {
    if (activeCategory === "all") return galleryPhotos;
    return galleryPhotos.filter((photo) => photo.category === activeCategory);
  }, [activeCategory]);

  const counts = useMemo(() => {
    const map: Record<GalleryCategory, number> = {
      all: galleryPhotos.length,
      towing: 0,
      recovery: 0,
      roadside: 0,
    };
    for (const photo of galleryPhotos) {
      map[photo.category] += 1;
    }
    return map;
  }, []);

  const selectedPhoto =
    selectedIndex !== null ? visiblePhotos[selectedIndex] ?? null : null;

  const goPrevious = useCallback(() => {
    setSelectedIndex((prev) => {
      if (prev === null || visiblePhotos.length === 0) return null;
      return (prev - 1 + visiblePhotos.length) % visiblePhotos.length;
    });
  }, [visiblePhotos.length]);

  const goNext = useCallback(() => {
    setSelectedIndex((prev) => {
      if (prev === null || visiblePhotos.length === 0) return null;
      return (prev + 1) % visiblePhotos.length;
    });
  }, [visiblePhotos.length]);

  useEffect(() => {
    if (selectedIndex === null) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrevious();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedIndex, goPrevious, goNext]);

  function handleCategoryChange(category: GalleryCategory) {
    setActiveCategory(category);
    setSelectedIndex(null);
  }

  const isBento = activeCategory === "all";

  return (
    <div className="space-y-8">
      {/* Category filter bar */}
      <div
        role="tablist"
        aria-label={gallery.title}
        className="flex flex-wrap items-center gap-2"
      >
        {galleryCategories.map((category) => {
          const active = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleCategoryChange(category)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                active
                  ? "bg-ink text-ink-foreground shadow-sm"
                  : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground",
              )}
            >
              {active && (
                <span
                  className="size-1.5 rounded-full bg-primary"
                  aria-hidden="true"
                />
              )}
              <span>{gallery.categories[category]}</span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-xs tabular-nums",
                  active
                    ? "bg-white/15 text-ink-foreground"
                    : "bg-background/80 text-muted-foreground",
                )}
              >
                {counts[category]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Photo grid */}
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visiblePhotos.map((photo, index) => {
          const meta = gallery.photos[photo.id];
          const isFeatured = isBento && Boolean(photo.featured);

          return (
            <li
              key={photo.id}
              className={cn(
                "reveal",
                isFeatured && "sm:col-span-2 lg:col-span-2 lg:row-span-2",
              )}
            >
              <button
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-label={`${meta.title} — ${meta.location}`}
                className={cn(
                  "group relative block w-full overflow-hidden rounded-2xl bg-muted text-left ring-1 ring-border/80 transition-shadow hover:ring-primary/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  isFeatured
                    ? "aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[420px]"
                    : "aspect-[4/3]",
                )}
              >
                <Image
                  src={photo.image}
                  alt={meta.alt}
                  fill
                  placeholder="blur"
                  priority={index < 3}
                  sizes={
                    isFeatured
                      ? "(min-width: 1024px) 66vw, 100vw"
                      : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  }
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />

                {/* Bottom gradient scrim */}
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/25 to-ink/10 transition-opacity duration-300 group-hover:from-ink/95"
                  aria-hidden="true"
                />

                {/* Top bar: category pill + expand hint */}
                <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-3.5 sm:p-4">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium backdrop-blur-sm",
                      isFeatured
                        ? "bg-primary text-primary-foreground"
                        : "bg-ink/75 text-ink-foreground",
                    )}
                  >
                    {gallery.categories[photo.category]}
                  </span>
                  <span className="flex size-8 items-center justify-center rounded-full bg-ink/70 text-ink-foreground opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                    <Maximize2 className="size-3.5" aria-hidden="true" />
                  </span>
                </div>

                {/* Bottom caption */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 sm:p-5">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-primary">
                    <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>{meta.location}</span>
                  </div>
                  <p
                    className={cn(
                      "mt-1 font-heading font-bold tracking-tight text-white",
                      isFeatured ? "text-xl sm:text-2xl" : "text-lg",
                    )}
                  >
                    {meta.title}
                  </p>
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      {/* Lightbox modal */}
      <Dialog
        open={selectedPhoto !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedIndex(null);
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="w-[calc(100%-1.5rem)] max-w-5xl overflow-hidden rounded-2xl border border-white/10 bg-ink p-0 text-ink-foreground shadow-2xl sm:max-w-5xl"
        >
          {selectedPhoto && selectedIndex !== null && (
            <div className="flex flex-col">
              {/* Header */}
              <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3 sm:px-6">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="inline-flex shrink-0 items-center rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">
                    {gallery.categories[selectedPhoto.category]}
                  </span>
                  <DialogTitle className="truncate font-heading text-base font-bold text-white sm:text-lg">
                    {gallery.photos[selectedPhoto.id].title}
                  </DialogTitle>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-xs font-medium text-ink-muted tabular-nums">
                    {gallery.lightbox.counter
                      .replace("{current}", String(selectedIndex + 1))
                      .replace("{total}", String(visiblePhotos.length))}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedIndex(null)}
                    aria-label={gallery.lightbox.close}
                    className="flex size-8 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Image stage */}
              <div className="relative flex aspect-[4/3] max-h-[70vh] w-full items-center justify-center bg-black/50 sm:aspect-[16/10]">
                <Image
                  src={selectedPhoto.image}
                  alt={gallery.photos[selectedPhoto.id].alt}
                  fill
                  sizes="(min-width: 1024px) 1024px, 100vw"
                  className="object-contain"
                />

                {visiblePhotos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={goPrevious}
                      aria-label={gallery.lightbox.previous}
                      className="absolute top-1/2 left-3 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-ink/80 text-white ring-1 ring-white/15 backdrop-blur-sm transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      <ChevronLeft className="size-5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label={gallery.lightbox.next}
                      className="absolute top-1/2 right-3 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-ink/80 text-white ring-1 ring-white/15 backdrop-blur-sm transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      <ChevronRight className="size-5" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>

              {/* Footer caption */}
              <div className="flex flex-col gap-1 border-t border-white/10 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <p className="text-sm text-ink-muted">
                  {gallery.photos[selectedPhoto.id].alt}
                </p>
                <div className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-primary">
                  <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>{gallery.photos[selectedPhoto.id].location}</span>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

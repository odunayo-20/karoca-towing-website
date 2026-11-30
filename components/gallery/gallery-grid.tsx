import Image from "next/image";

import { galleryPhotos } from "@/lib/gallery";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { cn } from "@/lib/utils";

/** Real photos of the fleet and jobs. Renders nothing until there are photos. */
export function GallerySection({ dictionary }: { dictionary: Dictionary }) {
  const { gallery } = dictionary;
  if (galleryPhotos.length === 0) return null;

  // A single photo spans the full width instead of sitting alone in a grid cell.
  const single = galleryPhotos.length === 1;

  return (
    <section className="bg-background">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{gallery.title}</h2>
        <p className="mt-3 text-lg text-muted-foreground">{gallery.intro}</p>
        <ul
          className={cn(
            "mt-8 grid gap-4",
            !single && "sm:grid-cols-2 lg:grid-cols-3",
          )}
        >
          {galleryPhotos.map(({ id, image }) => (
            <li
              key={id}
              className={cn(
                "reveal relative overflow-hidden rounded-2xl bg-muted",
                single ? "aspect-[16/9]" : "aspect-[4/3]",
              )}
            >
              <Image
                src={image}
                alt={gallery.photos[id]}
                fill
                placeholder="blur"
                sizes={single ? "(min-width: 1152px) 1104px, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
                className="object-cover"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

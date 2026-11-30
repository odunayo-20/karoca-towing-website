import Image from "next/image";

import { galleryPhotos } from "@/lib/gallery";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { cn } from "@/lib/utils";

/** Real photos of the fleet and jobs, from `lib/gallery.ts`. */
export function GalleryGrid({ photos }: { photos: Dictionary["gallery"]["photos"] }) {
  // A single photo spans the full width instead of sitting alone in a grid cell.
  const single = galleryPhotos.length === 1;

  return (
    <ul className={cn("grid gap-4", !single && "sm:grid-cols-2 lg:grid-cols-3")}>
      {galleryPhotos.map(({ id, image }, index) => (
        <li
          key={id}
          className={cn(
            "relative overflow-hidden rounded-2xl bg-muted",
            single ? "aspect-[16/9]" : "aspect-[4/3]",
          )}
        >
          <Image
            src={image}
            alt={photos[id]}
            fill
            placeholder="blur"
            // The first row is visible straight away, so load it first.
            priority={index < 3}
            sizes={
              single
                ? "(min-width: 1152px) 1104px, 100vw"
                : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            }
            className="object-cover"
          />
        </li>
      ))}
    </ul>
  );
}

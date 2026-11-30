import type { StaticImageData } from "next/image";

import truckCoast from "@/public/images/tow-truck-coast.webp";

/**
 * Photos shown in the gallery. Real photos of the business only: no stock,
 * no generated images (PROJECT_RULES.md §5).
 *
 * To add a photo:
 * 1. Put the file in `public/images/gallery/` and import it below.
 * 2. Add its id to `galleryPhotoIds` and an entry to `galleryPhotos`.
 * 3. Describe what the photo shows in `gallery.photos.<id>` in every
 *    dictionary (`lib/i18n/messages/*.ts`); the type check lists any missing.
 */
export const galleryPhotoIds = ["truckCoast"] as const;

export type GalleryPhotoId = (typeof galleryPhotoIds)[number];

interface GalleryPhoto {
  id: GalleryPhotoId;
  image: StaticImageData;
}

export const galleryPhotos: readonly GalleryPhoto[] = [
  { id: "truckCoast", image: truckCoast },
];

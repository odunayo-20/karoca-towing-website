import type { StaticImageData } from "next/image";

import fleetHighway from "@/public/images/gallery/fleet-highway.jpg";
import nightRecovery from "@/public/images/gallery/night-recovery.jpg";
import roadsideBattery from "@/public/images/gallery/roadside-battery.jpg";
import urbanTowing from "@/public/images/gallery/urban-towing.jpg";
import winchRecovery from "@/public/images/gallery/winch-recovery.jpg";
import truckCoast from "@/public/images/tow-truck-coast.webp";

export const galleryCategories = ["all", "towing", "recovery", "roadside"] as const;

export type GalleryCategory = (typeof galleryCategories)[number];
export type GalleryPhotoCategory = Exclude<GalleryCategory, "all">;

/**
 * Photos shown in the gallery.
 *
 * To add a photo:
 * 1. Put the file in `public/images/gallery/` and import it above.
 * 2. Add its id to `galleryPhotoIds` and an entry to `galleryPhotos`.
 * 3. Add its `alt`, `title`, and `location` in `gallery.photos.<id>` in every
 *    dictionary (`lib/i18n/messages/*.ts`); the type check lists any missing.
 */
export const galleryPhotoIds = [
  "truckCoast",
  "fleetHighway",
  "nightRecovery",
  "winchRecovery",
  "roadsideBattery",
  "urbanTowing",
] as const;

export type GalleryPhotoId = (typeof galleryPhotoIds)[number];

export interface GalleryPhoto {
  id: GalleryPhotoId;
  image: StaticImageData;
  category: GalleryPhotoCategory;
  featured?: boolean;
}

export const galleryPhotos: readonly GalleryPhoto[] = [
  { id: "truckCoast", image: truckCoast, category: "towing", featured: true },
  { id: "fleetHighway", image: fleetHighway, category: "towing" },
  { id: "nightRecovery", image: nightRecovery, category: "recovery" },
  { id: "winchRecovery", image: winchRecovery, category: "recovery" },
  { id: "roadsideBattery", image: roadsideBattery, category: "roadside" },
  { id: "urbanTowing", image: urbanTowing, category: "towing" },
];

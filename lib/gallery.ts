import type { StaticImageData } from "next/image";

import boatTransport from "@/public/images/services/boat-transport.jpg";
import carTransport from "@/public/images/services/car-transport.jpg";
import craneServices from "@/public/images/services/crane-services.jpg";
import machineryTransport from "@/public/images/services/machinery-transport.jpg";
import trailerRental from "@/public/images/services/trailer-rental.jpg";
import vehicleRepair from "@/public/images/services/vehicle-repair.jpg";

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
  { id: "truckCoast", image: carTransport, category: "towing", featured: true },
  { id: "fleetHighway", image: machineryTransport, category: "towing" },
  { id: "nightRecovery", image: craneServices, category: "recovery" },
  { id: "winchRecovery", image: boatTransport, category: "recovery" },
  { id: "roadsideBattery", image: vehicleRepair, category: "roadside" },
  { id: "urbanTowing", image: trailerRental, category: "towing" },
];

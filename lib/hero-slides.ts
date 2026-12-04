import type { StaticImageData } from "next/image";

import boatTransport from "@/public/images/services/boat-transport.jpg";
import carTransport from "@/public/images/services/car-transport.jpg";
import vehicleRepair from "@/public/images/services/vehicle-repair.jpg";

/** Which wording in `hero.slideshow.alts` describes the photo. */
export type HeroSlideAlt = "seafront" | "recovery" | "battery";

export interface HeroSlideSource {
  id: string;
  image: StaticImageData;
  alt: HeroSlideAlt;
}

/**
 * The three photos behind the home page headline, in order.
 */
export const heroSlideSources: readonly HeroSlideSource[] = [
  { id: "recovery", image: carTransport, alt: "recovery" },
  { id: "seafront", image: boatTransport, alt: "seafront" },
  { id: "battery", image: vehicleRepair, alt: "battery" },
];

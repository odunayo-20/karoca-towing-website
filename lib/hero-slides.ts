import type { StaticImageData } from "next/image";

import roadsideBattery from "@/public/images/gallery/roadside-battery.jpg";
import urbanTowing from "@/public/images/gallery/urban-towing.jpg";
import winchRecovery from "@/public/images/gallery/winch-recovery.jpg";

/** Which wording in `hero.slideshow.alts` describes the photo. */
export type HeroSlideAlt = "seafront" | "recovery" | "battery";

export interface HeroSlideSource {
  id: string;
  image: StaticImageData;
  alt: HeroSlideAlt;
}

/**
 * The three photos behind the home page headline, in order.
 * PLACEHOLDERS: these came with the original site and are not Karoca's. Replace
 * them with photos of Karoca's own trucks and work: put the files in
 * `public/images/`, import them here, and update the matching wording in
 * `hero.slideshow.alts` in every dictionary.
 */
export const heroSlideSources: readonly HeroSlideSource[] = [
  { id: "seafront", image: urbanTowing, alt: "seafront" },
  { id: "recovery", image: winchRecovery, alt: "recovery" },
  { id: "battery", image: roadsideBattery, alt: "battery" },
];

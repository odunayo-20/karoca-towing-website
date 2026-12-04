import type { StaticImageData } from "next/image";

import type { ServiceKey } from "@/lib/business";
import fleetHighway from "@/public/images/gallery/fleet-highway.jpg";
import nightRecovery from "@/public/images/gallery/night-recovery.jpg";
import roadsideBattery from "@/public/images/gallery/roadside-battery.jpg";
import urbanTowing from "@/public/images/gallery/urban-towing.jpg";
import winchRecovery from "@/public/images/gallery/winch-recovery.jpg";
import towTruckCoast from "@/public/images/tow-truck-coast.webp";

/**
 * One photo per service, shown as decoration (empty alt text) on the services pages.
 * PLACEHOLDERS: they came with the original site and are not Karoca's, and none
 * shows a boat, a crane or a machine. Replace them with photos of Karoca's own
 * work: put the files in `public/images/`, import them here, and point each
 * service at its own photo. Nothing else needs to change.
 */
export const serviceImages: Record<ServiceKey, StaticImageData> = {
  carTransport: winchRecovery,
  machineryTransport: fleetHighway,
  boatTransport: towTruckCoast,
  repair: roadsideBattery,
  trailerRental: urbanTowing,
  crane: nightRecovery,
};

import type { StaticImageData } from "next/image";

import type { ServiceKey } from "@/lib/business";
import boatTransport from "@/public/images/services/boat-transport.jpg";
import carTransport from "@/public/images/services/car-transport.jpg";
import craneServices from "@/public/images/services/crane-services.jpg";
import machineryTransport from "@/public/images/services/machinery-transport.jpg";
import trailerRental from "@/public/images/services/trailer-rental.jpg";
import vehicleRepair from "@/public/images/services/vehicle-repair.jpg";

/**
 * One photo per service, shown as decoration (empty alt text) on the services pages.
 */
export const serviceImages: Record<ServiceKey, StaticImageData> = {
  carTransport,
  machineryTransport,
  boatTransport,
  repair: vehicleRepair,
  trailerRental,
  crane: craneServices,
};

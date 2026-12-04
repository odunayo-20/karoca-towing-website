import {
  Anchor,
  Car,
  Construction,
  Container,
  Wrench,
  Truck,
  type LucideIcon,
} from "lucide-react";

import type { ServiceKey } from "@/lib/business";

export const serviceIcons: Record<ServiceKey, LucideIcon> = {
  carTransport: Car,
  machineryTransport: Construction,
  boatTransport: Anchor,
  repair: Wrench,
  trailerRental: Container,
  crane: Truck,
};

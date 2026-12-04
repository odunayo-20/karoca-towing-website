import {
  Anchor,
  BatteryCharging,
  Bike,
  Car,
  Construction,
  CircleDot,
  Fuel,
  KeyRound,
  Ship,
  Truck,
  TriangleAlert,
  Van,
  type LucideIcon,
} from "lucide-react";

import type { Situation, VehicleType } from "@/lib/tow-request/options";

export const situationIcons: Record<Situation, LucideIcon> = {
  wontStart: BatteryCharging,
  accident: TriangleAlert,
  flatTyre: CircleDot,
  outOfFuel: Fuel,
  lockedOut: KeyRound,
  stuck: Anchor,
};

export const vehicleIcons: Record<VehicleType, LucideIcon> = {
  car: Car,
  van: Van,
  motorbike: Bike,
  truck: Truck,
  machinery: Construction,
  boat: Ship,
};

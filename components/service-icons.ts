import {
  Anchor,
  BatteryCharging,
  CircleDot,
  Fuel,
  KeyRound,
  Truck,
  type LucideIcon,
} from "lucide-react";

import type { ServiceKey } from "@/lib/business";

export const serviceIcons: Record<ServiceKey, LucideIcon> = {
  towing: Truck,
  jumpStart: BatteryCharging,
  tyreChange: CircleDot,
  fuel: Fuel,
  lockout: KeyRound,
  recovery: Anchor,
};

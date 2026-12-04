import {
  CarFront,
  createLucideIcon,
  Sailboat,
  Trailer,
  Wrench,
  type LucideIcon,
} from "lucide-react";

import type { ServiceKey } from "@/lib/business";

/** Lucide has no excavator or crane, so these two are drawn in the same style. */
export const Excavator = createLucideIcon("Excavator", [
  ["rect", { x: "2", y: "16", width: "12", height: "5", rx: "2.5", key: "tracks" }],
  ["path", { d: "M4 16v-5a1 1 0 0 1 1-1h4l2 3v3", key: "cab" }],
  ["path", { d: "M9 10l5-6 5 3", key: "boom" }],
  ["path", { d: "M19 7l2 6", key: "arm" }],
  ["path", { d: "M18 13h4l-1 3h-3z", key: "bucket" }],
]);

export const Crane = createLucideIcon("Crane", [
  ["path", { d: "M7 21V4", key: "mast" }],
  ["path", { d: "M3 6h18", key: "jib" }],
  ["path", { d: "M7 4l-3 2", key: "stay-back" }],
  ["path", { d: "M7 4l10 2", key: "stay-front" }],
  ["path", { d: "M4 6v3h3", key: "counterweight" }],
  ["path", { d: "M18 6v8", key: "cable" }],
  ["path", { d: "M18 14a1.5 1.5 0 1 1-1.5 1.5", key: "hook" }],
  ["path", { d: "M4 21h6", key: "base" }],
]);

export const serviceIcons: Record<ServiceKey, LucideIcon> = {
  carTransport: CarFront,
  machineryTransport: Excavator,
  boatTransport: Sailboat,
  repair: Wrench,
  trailerRental: Trailer,
  crane: Crane,
};

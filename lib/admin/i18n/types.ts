import type { Situation, VehicleType } from "@/lib/tow-request/options";

import type en from "./messages/en";

/** Turns the literal English strings into plain strings so other languages can differ. */
type Widen<T> = T extends string ? string : { [K in keyof T]: Widen<T[K]> };

/** The wording written for the admin portal (not shared with the public site). */
export type AdminMessages = Widen<typeof en>;

/** What screens receive: the portal wording plus vehicle and situation names from the public site. */
export type AdminDictionary = AdminMessages & {
  situations: Record<Situation, string>;
  vehicles: Record<VehicleType, string>;
};

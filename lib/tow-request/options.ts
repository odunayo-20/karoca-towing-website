/** What happened to the vehicle, as the customer describes it. */
export const situations = [
  "wontStart",
  "accident",
  "flatTyre",
  "outOfFuel",
  "lockedOut",
  "stuck",
] as const;

export type Situation = (typeof situations)[number];

export const vehicleTypes = ["car", "van", "motorbike", "truck", "machinery", "boat"] as const;

export type VehicleType = (typeof vehicleTypes)[number];

/** "advise": the customer wants a suggestion on where to take the vehicle. */
export const destinationKinds = ["advise", "address"] as const;

export type DestinationKind = (typeof destinationKinds)[number];

/** Paid to the driver on site; there is no online payment. */
export const paymentMethods = ["cash", "card"] as const;

export type PaymentMethod = (typeof paymentMethods)[number];

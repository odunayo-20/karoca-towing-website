import { z } from "zod";

import { requiredPhone } from "@/lib/forms/fields";

import { destinationKinds, paymentMethods, situations, vehicleTypes } from "./options";

export type TowRequestFieldError =
  | "pickupRequired"
  | "situationRequired"
  | "vehicleRequired"
  | "destinationRequired"
  | "textLong"
  | "nameRequired"
  | "phoneRequired"
  | "emailInvalid"
  | "paymentRequired";

const optionalText = (max: number) =>
  z.string().trim().max(max, { error: "textLong" satisfies TowRequestFieldError });

/** A map position; missing when the visitor typed an address the map could not find. */
const position = z
  .object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  })
  .nullable();

/**
 * Online tow request, shared by the browser (UX only) and the server (trusted).
 * Each object is one step of the request flow. Error messages are codes;
 * the flow translates them via the dictionary.
 */
export const towRequestSchema = z.object({
  /** Made once per request in the browser, so a double submit never creates two requests. */
  idempotencyKey: z.uuid(),
  pickup: z.object({
    address: z
      .string()
      .trim()
      .min(3, { error: "pickupRequired" satisfies TowRequestFieldError })
      .max(200, { error: "textLong" satisfies TowRequestFieldError }),
    position,
    /** Landmark, lane or floor that helps the driver find the vehicle. */
    note: optionalText(200),
  }),
  details: z.object({
    situation: z.enum(situations, { error: "situationRequired" satisfies TowRequestFieldError }),
    vehicle: z.enum(vehicleTypes, { error: "vehicleRequired" satisfies TowRequestFieldError }),
    plate: optionalText(15),
  }),
  /** "advise": the customer wants advice on where to take the vehicle; the address is ignored. */
  destination: z
    .object({
      kind: z.enum(destinationKinds),
      address: optionalText(200),
      position,
    })
    .refine((destination) => destination.kind === "advise" || destination.address.length >= 3, {
      error: "destinationRequired" satisfies TowRequestFieldError,
      path: ["address"],
    }),
  contact: z.object({
    name: z
      .string()
      .trim()
      .min(2, { error: "nameRequired" satisfies TowRequestFieldError })
      .max(100, { error: "nameRequired" satisfies TowRequestFieldError }),
    phone: requiredPhone<TowRequestFieldError>("phoneRequired"),
    email: z.union([
      z.literal(""),
      z
        .email({ error: "emailInvalid" satisfies TowRequestFieldError })
        .max(200, { error: "emailInvalid" satisfies TowRequestFieldError }),
    ]),
    payment: z.enum(paymentMethods, { error: "paymentRequired" satisfies TowRequestFieldError }),
    notes: optionalText(1000),
  }),
});

export type TowRequestInput = z.input<typeof towRequestSchema>;
export type TowRequest = z.output<typeof towRequestSchema>;

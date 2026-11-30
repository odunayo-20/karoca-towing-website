import { z } from "zod";

/** "YYYY-MM-DD" for a date, in UTC. */
function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * The earliest date accepted. One day of slack keeps visitors in time zones
 * behind UTC from being rejected for choosing their own "today".
 */
export function earliestBookingDate(now = new Date()): string {
  return isoDay(new Date(now.getTime() - 24 * 60 * 60 * 1000));
}

const requiredText = (min: number, max: number, error: BookingFieldError) =>
  z.string().trim().min(min, { error }).max(max, { error });

/**
 * Planned transport request, shared by the browser (UX only) and the server (trusted).
 * Error messages are codes; the form translates them via the dictionary.
 */
export const bookingSchema = z.object({
  name: requiredText(2, 100, "nameRequired"),
  phone: z
    .string()
    .trim()
    .min(6, { error: "phoneRequired" })
    .max(30, { error: "phoneRequired" })
    .regex(/^[+\d\s()/-]+$/, { error: "phoneRequired" }),
  email: z.union([
    z.literal(""),
    z.email({ error: "emailInvalid" }).max(200, { error: "emailInvalid" }),
  ]),
  vehicle: requiredText(2, 100, "vehicleRequired"),
  pickup: requiredText(3, 200, "pickupRequired"),
  destination: requiredText(3, 200, "destinationRequired"),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, { error: "dateInvalid" })
    .refine((value) => !Number.isNaN(Date.parse(value)), { error: "dateInvalid" })
    .refine((value) => value >= earliestBookingDate(), { error: "dateInvalid" }),
  notes: z.string().trim().max(1000, { error: "notesLong" }),
});

export type BookingInput = z.input<typeof bookingSchema>;

export type BookingFieldError =
  | "nameRequired"
  | "phoneRequired"
  | "emailInvalid"
  | "vehicleRequired"
  | "pickupRequired"
  | "destinationRequired"
  | "dateInvalid"
  | "notesLong";

import { z } from "zod";

import { locales } from "@/lib/i18n/config";
import { requiredPhone } from "@/lib/forms/fields";
import { situations, vehicleTypes } from "@/lib/tow-request/options";

const position = z
  .object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) })
  .nullable();

const text = (max: number) => z.string().trim().max(max, { error: `Keep this under ${max} characters.` });

/** A job booked by staff or a business customer on behalf of a caller. English messages: staff screens only. */
export const jobFormSchema = z.object({
  customerName: z.string().trim().min(2, { error: "Enter the customer's name." }).max(100),
  customerPhone: requiredPhone("Enter a phone number the driver can call."),
  /** Optional: with it, the customer gets emails with a link to follow the job. */
  customerEmail: z
    .string()
    .trim()
    .max(160)
    .refine((value) => value === "" || z.email().safeParse(value).success, { error: "Enter a valid email address." }),
  /** The language of the customer's emails and status page. */
  locale: z.enum(locales),
  claimReference: text(60),
  costCentre: text(40),
  plate: text(15),
  vehicle: z.enum(vehicleTypes, { error: "Choose a vehicle type." }),
  situation: z.enum(situations, { error: "Choose what happened." }),
  pickup: z.object({
    address: z.string().trim().min(3, { error: "Enter the pickup address." }).max(200),
    position,
  }),
  destination: z.object({ address: text(200), position }),
  /** A `datetime-local` value, or empty to dispatch now. */
  scheduledFor: z.string(),
  notes: text(1000),
  /** Staff only: the business customer this job is for. Empty for a phone job. */
  organisationId: z.string(),
});

export type JobFormInput = z.input<typeof jobFormSchema>;
export type JobForm = z.output<typeof jobFormSchema>;

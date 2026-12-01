import { z } from "zod";

import { fill } from "@/lib/admin/i18n/config";
import en from "@/lib/admin/i18n/messages/en";
import type { AdminDictionary } from "@/lib/admin/i18n/types";
import { locales } from "@/lib/i18n/config";
import { requiredPhone } from "@/lib/forms/fields";
import { situations, vehicleTypes } from "@/lib/tow-request/options";

const position = z
  .object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) })
  .nullable();

/** The form's rules, with messages in the given language (the form passes the staff member's). */
export function buildJobFormSchema(m: AdminDictionary["jobs"]["validation"]) {
  const text = (max: number) => z.string().trim().max(max, { error: fill(m.tooLong, { max }) });

  return z.object({
    customerName: z.string().trim().min(2, { error: m.customerName }).max(100),
    customerPhone: requiredPhone(m.customerPhone),
    /** Optional: with it, the customer gets emails with a link to follow the job. */
    customerEmail: z
      .string()
      .trim()
      .max(160)
      .refine((value) => value === "" || z.email().safeParse(value).success, { error: m.customerEmail }),
    /** The language of the customer's emails and status page. */
    locale: z.enum(locales),
    claimReference: text(60),
    costCentre: text(40),
    plate: text(15),
    vehicle: z.enum(vehicleTypes, { error: m.vehicle }),
    situation: z.enum(situations, { error: m.situation }),
    pickup: z.object({
      address: z.string().trim().min(3, { error: m.pickup }).max(200),
      position,
    }),
    destination: z.object({ address: text(200), position }),
    /** A `datetime-local` value, or empty to dispatch now. */
    scheduledFor: z.string(),
    notes: text(1000),
    /** Staff only: the business customer this job is for. Empty for a phone job. */
    organisationId: z.string(),
  });
}

/** A job booked by staff or a business customer on behalf of a caller. English messages: used by server actions. */
export const jobFormSchema = buildJobFormSchema(en.jobs.validation);

export type JobFormInput = z.input<typeof jobFormSchema>;
export type JobForm = z.output<typeof jobFormSchema>;

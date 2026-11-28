import { z } from "zod";

/**
 * Contact form fields, shared by the browser (UX only) and the server (trusted).
 * Error messages are codes; the form translates them via the dictionary.
 */
export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { error: "nameRequired" })
    .max(100, { error: "nameRequired" }),
  email: z.email({ error: "emailInvalid" }).max(200, { error: "emailInvalid" }),
  phone: z
    .string()
    .trim()
    .max(30, { error: "phoneInvalid" })
    .regex(/^[+\d\s()/-]*$/, { error: "phoneInvalid" }),
  message: z
    .string()
    .trim()
    .min(10, { error: "messageShort" })
    .max(2000, { error: "messageLong" }),
});

export type ContactInput = z.input<typeof contactSchema>;

export type ContactFieldError =
  | "nameRequired"
  | "emailInvalid"
  | "phoneInvalid"
  | "messageShort"
  | "messageLong";

export type ContactResult =
  | { ok: true }
  | { ok: false; error: "invalid" | "rateLimited" | "unavailable" | "failed" };

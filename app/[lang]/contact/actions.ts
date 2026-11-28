"use server";

import { headers } from "next/headers";
import { Resend } from "resend";

import { contactSchema, type ContactResult } from "@/lib/contact/schema";
import { isLocale } from "@/lib/i18n/config";
import { isRateLimited } from "@/lib/rate-limit";

/** Submissions faster than this are treated as bots. */
const MIN_FILL_TIME_MS = 3000;

interface ContactSubmission {
  fields: unknown;
  locale: string;
  /** Honeypot: hidden from people, often filled in by bots. */
  website: string;
  /** Milliseconds the form was open before submitting. */
  fillTimeMs: number;
}

export async function sendContactMessage(
  submission: ContactSubmission,
): Promise<ContactResult> {
  // Bots get a fake success so they learn nothing.
  if (submission.website || submission.fillTimeMs < MIN_FILL_TIME_MS) {
    return { ok: true };
  }

  const parsed = contactSchema.safeParse(submission.fields);
  if (!parsed.success) return { ok: false, error: "invalid" };

  const requestHeaders = await headers();
  const ip =
    requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(`contact:${ip}`, { limit: 5, windowMs: 10 * 60 * 1000 })) {
    return { ok: false, error: "rateLimited" };
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !to || !from) {
    console.error(
      "Contact form is not configured: set RESEND_API_KEY, CONTACT_TO_EMAIL and CONTACT_FROM_EMAIL.",
    );
    return { ok: false, error: "unavailable" };
  }

  const { name, email, phone, message } = parsed.data;
  const language = isLocale(submission.locale) ? submission.locale : "unknown";

  // Plain text only, so visitor input can never inject HTML into the email.
  const text = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Phone: ${phone || "-"}`,
    `Website language: ${language}`,
    "",
    message,
  ].join("\n");

  try {
    const { error } = await new Resend(apiKey).emails.send({
      from,
      to,
      replyTo: email,
      subject: `Website message from ${name.replace(/[\r\n]+/g, " ")}`,
      text,
    });
    if (error) {
      console.error("Resend rejected the contact email:", error.name);
      return { ok: false, error: "failed" };
    }
    return { ok: true };
  } catch (cause) {
    console.error("Sending the contact email failed:", cause);
    return { ok: false, error: "failed" };
  }
}

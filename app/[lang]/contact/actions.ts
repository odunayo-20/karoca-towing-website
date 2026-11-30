"use server";

import { sendBusinessEmail } from "@/lib/email/send-email";
import { contactSchema } from "@/lib/contact/schema";
import type { BotSignals, FormResult } from "@/lib/forms/result";
import { isOverRateLimit, looksLikeBot } from "@/lib/forms/spam-guard";
import { isLocale } from "@/lib/i18n/config";

interface ContactSubmission extends BotSignals {
  fields: unknown;
  locale: string;
}

export async function sendContactMessage(
  submission: ContactSubmission,
): Promise<FormResult> {
  // Bots get a fake success so they learn nothing.
  if (looksLikeBot(submission)) return { ok: true };

  const parsed = contactSchema.safeParse(submission.fields);
  if (!parsed.success) return { ok: false, error: "invalid" };

  if (await isOverRateLimit("contact")) {
    return { ok: false, error: "rateLimited" };
  }

  const { name, email, phone, message } = parsed.data;
  const language = isLocale(submission.locale) ? submission.locale : "unknown";

  const status = await sendBusinessEmail({
    subject: `Website message from ${name}`,
    replyTo: email,
    text: [
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone: ${phone || "-"}`,
      `Website language: ${language}`,
      "",
      message,
    ].join("\n"),
  });

  return status === "sent" ? { ok: true } : { ok: false, error: status };
}

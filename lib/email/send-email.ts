import "server-only";

import { Resend } from "resend";

interface BusinessEmail {
  subject: string;
  /** Plain text only, so visitor input can never inject HTML into the email. */
  text: string;
  replyTo?: string;
}

/** Sends an email to the business inbox configured in the environment. */
export async function sendBusinessEmail({
  subject,
  text,
  replyTo,
}: BusinessEmail): Promise<"sent" | "unavailable" | "failed"> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !to || !from) {
    console.error(
      "Email is not configured: set RESEND_API_KEY, CONTACT_TO_EMAIL and CONTACT_FROM_EMAIL.",
    );
    return "unavailable";
  }

  try {
    const { error } = await new Resend(apiKey).emails.send({
      from,
      to,
      replyTo,
      // Line breaks in a subject could inject extra email headers.
      subject: subject.replace(/[\r\n]+/g, " "),
      text,
    });
    if (error) {
      console.error("Resend rejected the email:", error.name);
      return "failed";
    }
    return "sent";
  } catch (cause) {
    console.error("Sending the email failed:", cause);
    return "failed";
  }
}

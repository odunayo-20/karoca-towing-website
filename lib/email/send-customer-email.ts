import "server-only";

import { Resend } from "resend";

interface CustomerEmail {
  to: string;
  subject: string;
  /** Plain text only, so no input can inject HTML into the email. */
  text: string;
}

/**
 * Sends an email to a customer through Resend. Uses the same sender as the
 * business emails (CONTACT_FROM_EMAIL), which must be an address on a domain
 * verified in Resend for mail to reach anyone but the account owner.
 */
export async function sendCustomerEmail({
  to,
  subject,
  text,
}: CustomerEmail): Promise<"sent" | "unavailable" | "failed"> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !from) {
    console.error("Email is not configured: set RESEND_API_KEY and CONTACT_FROM_EMAIL.");
    return "unavailable";
  }

  try {
    const { error } = await new Resend(apiKey).emails.send({
      from,
      to,
      // Line breaks in a subject could inject extra email headers.
      subject: subject.replace(/[\r\n]+/g, " "),
      text,
    });
    if (error) {
      console.error("Resend rejected the customer email:", error.name);
      return "failed";
    }
    return "sent";
  } catch (cause) {
    console.error("Sending the customer email failed:", cause);
    return "failed";
  }
}

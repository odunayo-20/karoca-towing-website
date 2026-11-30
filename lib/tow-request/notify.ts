import "server-only";

import type { JobStatus } from "@/lib/admin/options";
import { business } from "@/lib/business";
import { sendCustomerEmail } from "@/lib/email/send-customer-email";
import { defaultLocale, isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { siteUrl } from "@/lib/seo";

/** The address of the customer's status page for a request. */
export function trackingUrl(locale: string, jobId: string) {
  return new URL(`/${isLocale(locale) ? locale : defaultLocale}/request/${jobId}`, siteUrl).toString();
}

/**
 * Emails the customer about their request, in the language they used, with a
 * link to the status page. "skipped" when they gave no email address.
 */
export async function notifyCustomer(job: {
  id: string;
  reference: number;
  locale: string;
  customerEmail: string | null;
  status: JobStatus;
}): Promise<"sent" | "skipped" | "unavailable" | "failed"> {
  if (!job.customerEmail) return "skipped";
  const locale = isLocale(job.locale) ? job.locale : defaultLocale;
  const { requestPage } = await getDictionary(locale);
  const { statuses, emailLink, emailCall } = requestPage.tracking;
  const status = statuses[job.status];

  return sendCustomerEmail({
    to: job.customerEmail,
    subject: `${status.title} – #${job.reference}`,
    text: [
      status.text,
      "",
      `${emailLink} ${trackingUrl(locale, job.id)}`,
      "",
      `${emailCall} ${business.phone.display}`,
      "",
      business.name,
    ].join("\n"),
  });
}

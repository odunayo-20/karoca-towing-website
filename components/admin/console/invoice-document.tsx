import Link from "next/link";

import { formatDate, formatDateTime, formatIsoDate, formatMoney } from "@/lib/admin/format";
import { fill } from "@/lib/admin/i18n/config";
import { getAdminI18n } from "@/lib/admin/i18n/server";
import { invoiceLabel } from "@/lib/admin/invoices";
import { vatBreakdown } from "@/lib/admin/invoice-vat";
import { business, formatAddress } from "@/lib/business";
import type { Job } from "@/lib/admin/jobs";

interface InvoiceDocumentProps {
  invoice: {
    number: number;
    organisationName: string;
    organisationAddress: string | null;
    organisationTaxId: string | null;
    periodStart: string;
    periodEnd: string;
    dueOn: string;
    status: "open" | "paid";
    createdAt: Date;
    paidOn: string | null;
    paymentReference: string | null;
  };
  lines: Job[];
  /** Where a line's job opens. */
  jobHref: (jobId: string) => string;
}

/**
 * The invoice as one printable sheet: who issues it, who it is for, every job with
 * its time, route and price, and the totals. Disputed jobs are listed but not counted.
 */
export async function InvoiceDocument({ invoice, lines, jobHref }: InvoiceDocumentProps) {
  const { t, locale } = await getAdminI18n();
  const d = t.invoices.document;
  const counted = lines.filter((line) => !line.disputedAt);
  const total = counted.reduce((sum, line) => sum + (line.priceCents ?? 0), 0);
  const vat = vatBreakdown(total);

  return (
    <article aria-label={fill(d.ariaLabel, { label: invoiceLabel(invoice.number) })} className="rounded-xl border border-border bg-background p-6 print:rounded-none print:border-0 print:p-0 sm:p-8">
      <header className="flex flex-wrap items-start justify-between gap-6">
        <div className="text-sm">
          <p className="text-base font-semibold">{business.legal?.name ?? business.name}</p>
          {business.legal ? <p>{fill(d.oib, { oib: business.legal.oib })}</p> : null}
          {business.address ? <p>{formatAddress(business.address)}</p> : null}
          <p>{business.phone.display}</p>
        </div>
        <div className="text-end">
          <p className="text-2xl font-semibold tracking-tight">{invoiceLabel(invoice.number)}</p>
          <p className="text-sm text-muted-foreground">{fill(d.issued, { date: formatDate(invoice.createdAt, locale) })}</p>
          <p className="text-sm text-muted-foreground">{fill(d.due, { date: formatIsoDate(invoice.dueOn, locale) })}</p>
        </div>
      </header>

      <section className="mt-6 grid grid-cols-1 gap-6 text-sm sm:grid-cols-2">
        <div>
          <h2 className="mb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{d.invoicedTo}</h2>
          <p className="font-semibold">{invoice.organisationName}</p>
          {invoice.organisationAddress ? <p>{invoice.organisationAddress}</p> : null}
          {invoice.organisationTaxId ? <p>{invoice.organisationTaxId}</p> : null}
        </div>
        <div>
          <h2 className="mb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{d.period}</h2>
          <p>
            {fill(d.jobsCompleted, { start: formatIsoDate(invoice.periodStart, locale), end: formatIsoDate(invoice.periodEnd, locale) })}
          </p>
        </div>
      </section>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-xs text-muted-foreground">
              <th scope="col" className="py-2 pe-3 text-start font-medium">{d.colJob}</th>
              <th scope="col" className="px-3 py-2 text-start font-medium">{d.colCompleted}</th>
              <th scope="col" className="px-3 py-2 text-start font-medium">{d.colRoute}</th>
              <th scope="col" className="py-2 ps-3 text-end font-medium">{d.colPrice}</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line) => (
              <tr key={line.id} className="border-b border-border align-top">
                <td className="py-3 pe-3 font-semibold tabular-nums">
                  <Link href={jobHref(line.id)} className="underline-offset-4 hover:underline print:no-underline">
                    #{line.reference}
                  </Link>
                  <span className="block text-xs font-normal text-muted-foreground">
                    {t.vehicles[line.vehicleType]} · {t.situations[line.situation]}
                    {line.plate ? ` · ${line.plate}` : ""}
                  </span>
                  {line.claimReference ? <span className="block text-xs font-normal text-muted-foreground">{fill(d.ref, { ref: line.claimReference })}</span> : null}
                </td>
                <td className="px-3 py-3 whitespace-nowrap tabular-nums">{line.completedAt ? formatDateTime(line.completedAt, locale) : "–"}</td>
                <td className="px-3 py-3 text-muted-foreground">
                  {line.pickupAddress}
                  {line.destinationAddress ? ` → ${line.destinationAddress}` : ""}
                </td>
                <td className="py-3 ps-3 text-end tabular-nums">
                  {line.priceCents === null ? "–" : formatMoney(line.priceCents, locale)}
                  {line.disputedAt ? <span className="block text-xs font-semibold text-destructive">{d.disputedNotCounted}</span> : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <dl className="mt-4 ms-auto flex max-w-xs flex-col gap-1.5 text-sm">
        {vat ? (
          <>
            <div className="flex justify-between gap-6">
              <dt className="text-muted-foreground">{d.amountWithoutVat}</dt>
              <dd className="tabular-nums">{formatMoney(vat.netCents, locale)}</dd>
            </div>
            <div className="flex justify-between gap-6">
              <dt className="text-muted-foreground">{fill(d.vat, { rate: vat.ratePercent })}</dt>
              <dd className="tabular-nums">{formatMoney(vat.vatCents, locale)}</dd>
            </div>
          </>
        ) : null}
        <div className="flex justify-between gap-6 border-t border-border pt-2 text-base font-semibold">
          <dt>{d.totalDue}</dt>
          <dd className="tabular-nums">{formatMoney(vat ? vat.grossCents : total, locale)}</dd>
        </div>
      </dl>

      {business.legal && !business.legal.vatRegistered ? (
        <p className="mt-4 text-xs text-muted-foreground">{d.notVatRegistered}</p>
      ) : null}
      {invoice.status === "paid" && invoice.paidOn ? (
        <p className="mt-4 text-sm font-medium">
          {fill(d.paidOn, { date: formatIsoDate(invoice.paidOn, locale) })}
          {invoice.paymentReference ? ` · ${invoice.paymentReference}` : ""}
        </p>
      ) : null}
    </article>
  );
}

import { ArrowLeft, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { InvoiceDocument } from "@/components/admin/console/invoice-document";
import { InvoicePayment } from "@/components/admin/console/invoice-payment";
import { PrintButton } from "@/components/admin/console/print-button";
import { ConsoleShell } from "@/components/admin/console/shell";
import { StatusDot } from "@/components/admin/console/ui";
import { PageLoading } from "@/components/admin/page-loading";
import { buttonVariants } from "@/components/ui/button";
import { zagrebToday } from "@/lib/admin/format";
import { vatSetupMissing } from "@/lib/admin/invoice-vat";
import { getInvoice, invoiceLabel } from "@/lib/admin/invoices";
import { canManageInvoices, requireStaff } from "@/lib/auth/guard";

export const metadata = { title: "Invoice" };

export default function AdminInvoicePage({ params }: PageProps<"/admin/invoices/[id]">) {
  return (
    <PageLoading layout="table">
      <AdminInvoice params={params} />
    </PageLoading>
  );
}

async function AdminInvoice({ params }: Pick<PageProps<"/admin/invoices/[id]">, "params">) {
  const user = await requireStaff();
  if (!canManageInvoices(user)) redirect("/admin");
  const { id } = await params;
  const found = await getInvoice(id, undefined);
  if (!found) notFound();
  const { invoice, lines } = found;
  const missingVat = vatSetupMissing();
  const missingBuyer = !invoice.organisationAddress || !invoice.organisationTaxId;

  return (
    <ConsoleShell
      user={user}
      page="invoices"
      title={invoiceLabel(invoice.number)}
      description={`${invoice.organisationName} · due ${new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(`${invoice.dueOn}T12:00:00Z`))}`}
      actions={
        <>
          <StatusDot tone={invoice.status === "paid" ? "green" : "amber"}>{invoice.status === "paid" ? "Paid" : "Open"}</StatusDot>
          <PrintButton disabled={missingVat} />
          <Link href="/admin/invoices" className={buttonVariants({ variant: "outline", size: "touch" })}>
            <ArrowLeft aria-hidden="true" />
            All invoices
          </Link>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {missingVat ? (
          <p role="alert" className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm print:hidden">
            <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-destructive" />
            <span>
              <strong>Printing is turned off.</strong> The business is registered for VAT, but the VAT rate and whether job
              prices include VAT are not set. Ask your accountant, then set <code>invoiceVat</code> in <code>lib/business.ts</code>.
            </span>
          </p>
        ) : null}
        {missingBuyer ? (
          <p className="rounded-xl border border-border bg-background p-4 text-sm text-muted-foreground print:hidden">
            {invoice.organisationName} has no {invoice.organisationAddress ? "tax number" : invoice.organisationTaxId ? "billing address" : "billing address or tax number"} yet.
            Add it under Businesses so it appears on the invoice.
          </p>
        ) : null}
        <p className="text-xs text-muted-foreground print:hidden">
          This is a list of the jobs billed. Confirm with your accountant that it meets your invoicing and fiscalisation duties
          before you send it as your invoice.
        </p>

        <InvoiceDocument invoice={invoice} lines={lines} jobHref={(jobId) => `/admin/jobs?job=${jobId}`} />

        <div className="print:hidden">
          <h2 className="mb-2 text-sm font-semibold">Payment</h2>
          {invoice.status === "paid" ? (
            <p className="mb-3 text-sm text-muted-foreground">
              Recorded by {invoice.paidByName ?? "staff"}
              {invoice.paidOn ? ` for ${invoice.paidOn}` : ""}.
            </p>
          ) : null}
          <InvoicePayment
            invoiceId={invoice.id}
            status={invoice.status}
            today={zagrebToday()}
          />
        </div>
      </div>
    </ConsoleShell>
  );
}

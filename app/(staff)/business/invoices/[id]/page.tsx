import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { InvoiceDocument } from "@/components/admin/console/invoice-document";
import { PrintButton } from "@/components/admin/console/print-button";
import { PageLoading } from "@/components/admin/page-loading";
import { vatSetupMissing } from "@/lib/admin/invoice-vat";
import { PortalShell } from "@/components/admin/portal-shell";
import { Pill } from "@/components/admin/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { getInvoice, invoiceLabel, invoiceScope } from "@/lib/admin/invoices";
import { canManageInvoices, homePath, isStaff, requirePortalUser } from "@/lib/auth/guard";

export const metadata = { title: "Invoice" };

export default function InvoicePage({ params }: PageProps<"/business/invoices/[id]">) {
  return (
    <PageLoading>
      <InvoicePageContent params={params} />
    </PageLoading>
  );
}

async function InvoicePageContent({ params }: Pick<PageProps<"/business/invoices/[id]">, "params">) {
  const { id: routeId } = await params;
  const user = await requirePortalUser(`/admin/invoices/${routeId}`);
  if (!canManageInvoices(user) && (isStaff(user) || user.role !== "admin")) redirect(homePath(user));
  const id = routeId;
  const found = await getInvoice(id, invoiceScope(user));
  if (!found) notFound();
  const { invoice, lines } = found;

  return (
    <PortalShell
      user={user}
      page="invoices"
      title={invoiceLabel(invoice.number)}
      actions={
        <Link href="/business/invoices" className={buttonVariants({ variant: "outline", size: "touch" })}>
          <ArrowLeft aria-hidden="true" />
          All invoices
        </Link>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3 print:hidden">
          {invoice.status === "paid" ? <Pill tone="green">Paid</Pill> : <Pill tone="amber">Open</Pill>}
          <PrintButton disabled={vatSetupMissing()} />
        </div>
        <InvoiceDocument invoice={invoice} lines={lines} jobHref={(jobId) => `/business/jobs/${jobId}`} />
      </div>
    </PortalShell>
  );
}

import { Download } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { ConsoleShell } from "@/components/admin/console/shell";
import { EmptyState, Panel, Stat, StatusDot } from "@/components/admin/console/ui";
import { CreateInvoiceForm } from "@/components/admin/create-invoice-form";
import { PageLoading } from "@/components/admin/page-loading";
import { buttonVariants } from "@/components/ui/button";
import { currentTime, formatIsoDate, formatMoney } from "@/lib/admin/format";
import { invoiceLabel, listInvoices } from "@/lib/admin/invoices";
import { listOrganisations } from "@/lib/admin/jobs";
import { canManageInvoices, requireStaff } from "@/lib/auth/guard";

export const metadata = { title: "Invoices" };

const sixMonths = 183 * 24 * 60 * 60 * 1000;

export default function AdminInvoicesPage() {
  return (
    <PageLoading layout="table">
      <AdminInvoices />
    </PageLoading>
  );
}

async function AdminInvoices() {
  const user = await requireStaff();
  if (!canManageInvoices(user)) redirect("/admin");
  const [invoices, organisations] = await Promise.all([
    listInvoices(undefined, new Date(currentTime() - sixMonths)),
    listOrganisations(),
  ]);
  const open = invoices.filter((invoice) => invoice.status === "open");
  const openBalance = open.reduce((sum, invoice) => sum + invoice.amountCents, 0);
  const billedJobs = invoices.reduce((sum, invoice) => sum + invoice.jobs, 0);
  const disputedJobs = invoices.reduce((sum, invoice) => sum + invoice.disputedJobs, 0);

  return (
    <ConsoleShell
      user={user}
      page="invoices"
      title="Invoices"
      description="Bill business customers for completed jobs, and record payments."
      actions={
        <Link href="/business/invoices/export" prefetch={false} download className={buttonVariants({ variant: "outline", size: "touch" })}>
          <Download aria-hidden="true" />
          Export CSV
        </Link>
      }
    >
      <dl className="grid gap-4 sm:grid-cols-3">
        <Stat label="Open balance" value={formatMoney(openBalance)} footer={`${open.length} open ${open.length === 1 ? "invoice" : "invoices"}`} />
        <Stat label="Jobs billed" value={billedJobs} footer="Last 6 months" />
        <Stat
          label="Disputed jobs"
          value={disputedJobs}
          tone={disputedJobs > 0 ? "alert" : "default"}
          footer="Left out of the amount until settled"
        />
      </dl>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-start">
        <Panel>
          {invoices.length === 0 ? (
            <EmptyState title="No invoices yet">Create one from the form when a business customer has completed, priced jobs.</EmptyState>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
                    <th scope="col" className="px-4 py-2.5 text-start font-medium">Invoice</th>
                    <th scope="col" className="px-4 py-2.5 text-start font-medium">Business</th>
                    <th scope="col" className="px-4 py-2.5 text-start font-medium">Period</th>
                    <th scope="col" className="px-4 py-2.5 text-end font-medium">Jobs</th>
                    <th scope="col" className="px-4 py-2.5 text-end font-medium">Amount</th>
                    <th scope="col" className="px-4 py-2.5 text-start font-medium">Status</th>
                    <th scope="col" className="px-4 py-2.5">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((invoice) => (
                    <tr key={invoice.id} className="border-b border-border last:border-0 hover:bg-muted/50">
                      <td className="px-4 py-3 font-semibold tabular-nums">
                        <Link href={`/admin/invoices/${invoice.id}`} className="underline-offset-4 hover:underline">
                          {invoiceLabel(invoice.number)}
                        </Link>
                      </td>
                      <td className="px-4 py-3">{invoice.organisationName}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                        {formatIsoDate(invoice.periodStart)} – {formatIsoDate(invoice.periodEnd)}
                      </td>
                      <td className="px-4 py-3 text-end tabular-nums">
                        {invoice.jobs}
                        {invoice.disputedJobs > 0 ? (
                          <span className="block text-xs text-destructive">{invoice.disputedJobs} disputed</span>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-end font-semibold tabular-nums">{formatMoney(invoice.amountCents)}</td>
                      <td className="px-4 py-3">
                        {invoice.status === "paid" ? (
                          <StatusDot tone="green">Paid</StatusDot>
                        ) : (
                          <StatusDot tone="amber">Due {formatIsoDate(invoice.dueOn)}</StatusDot>
                        )}
                      </td>
                      <td className="px-4 py-3 text-end">
                        <Link href={`/admin/invoices/${invoice.id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
                          {invoice.status === "open" ? "Open and record payment" : "Open"}
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <CreateInvoiceForm organisations={organisations.map(({ id, name }) => ({ id, name }))} />
      </div>
    </ConsoleShell>
  );
}

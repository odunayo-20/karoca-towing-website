import { Download, Info } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { PageLoading } from "@/components/admin/page-loading";
import { PortalShell } from "@/components/admin/portal-shell";
import { CreateInvoiceForm } from "@/components/admin/create-invoice-form";
import { MarkPaidButton } from "@/components/admin/mark-paid-button";
import { Pill } from "@/components/admin/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { currentTime, formatIsoDate, formatMoney } from "@/lib/admin/format";
import { invoiceLabel, invoiceScope, listInvoices } from "@/lib/admin/invoices";
import { listOrganisations } from "@/lib/admin/jobs";
import { canManageInvoices, homePath, isStaff, requirePortalUser } from "@/lib/auth/guard";

export const metadata = { title: "Invoices" };

const sixMonths = 183 * 24 * 60 * 60 * 1000;

export default function InvoicesPage() {
  return (
    <PageLoading>
      <InvoicesPageContent />
    </PageLoading>
  );
}

async function InvoicesPageContent() {
  const user = await requirePortalUser("/admin/invoices");
  // Staff administrators manage invoices; a business administrator reads their own.
  if (!canManageInvoices(user) && (isStaff(user) || user.role !== "admin")) redirect(homePath(user));
  const manage = canManageInvoices(user);

  const [invoices, organisations] = await Promise.all([
    listInvoices(invoiceScope(user), new Date(currentTime() - sixMonths)),
    manage ? listOrganisations() : Promise.resolve([]),
  ]);
  const open = invoices.filter((invoice) => invoice.status === "open");
  const openBalance = open.reduce((sum, invoice) => sum + invoice.amountCents, 0);
  const billedJobs = invoices.reduce((sum, invoice) => sum + invoice.jobs, 0);
  const disputedJobs = invoices.reduce((sum, invoice) => sum + invoice.disputedJobs, 0);

  return (
    <PortalShell
      user={user}
      page="invoices"
      title="Invoices"
      actions={
        <Link href="/business/invoices/export" prefetch={false} download className={buttonVariants({ variant: "outline", size: "touch" })}>
          <Download aria-hidden="true" />
          Export CSV
        </Link>
      }
    >
      <dl className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-background p-4 shadow-sm">
          <dt className="text-sm font-semibold text-muted-foreground">Open balance</dt>
          <dd className="text-3xl font-bold tabular-nums">{formatMoney(openBalance)}</dd>
          <dd className="text-sm text-muted-foreground">{open.length} open {open.length === 1 ? "invoice" : "invoices"}</dd>
        </div>
        <div className="rounded-2xl bg-background p-4 shadow-sm">
          <dt className="text-sm font-semibold text-muted-foreground">Jobs billed</dt>
          <dd className="text-3xl font-bold tabular-nums">{billedJobs}</dd>
          <dd className="text-sm text-muted-foreground">Last 6 months</dd>
        </div>
        <div className="rounded-2xl bg-background p-4 shadow-sm">
          <dt className="text-sm font-semibold text-muted-foreground">Disputed jobs</dt>
          <dd className="text-3xl font-bold tabular-nums">{disputedJobs}</dd>
          <dd className="text-sm text-muted-foreground">Left out of the amount until settled</dd>
        </div>
      </dl>

      <section aria-label="Invoices" className="mt-6 overflow-hidden rounded-2xl bg-background shadow-sm">
        {invoices.length === 0 ? (
          <p className="p-6 text-center text-sm text-muted-foreground">No invoices yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-xs tracking-wide text-muted-foreground uppercase">
                  <th scope="col" className="px-4 py-3 text-start font-semibold">Invoice</th>
                  {manage ? <th scope="col" className="px-4 py-3 text-start font-semibold">Customer</th> : null}
                  <th scope="col" className="px-4 py-3 text-start font-semibold">Period</th>
                  <th scope="col" className="px-4 py-3 text-start font-semibold">Jobs</th>
                  <th scope="col" className="px-4 py-3 text-end font-semibold">Amount</th>
                  <th scope="col" className="px-4 py-3 text-start font-semibold">Status</th>
                  {manage ? <th scope="col" className="px-4 py-3 text-start font-semibold"><span className="sr-only">Actions</span></th> : null}
                </tr>
              </thead>
              <tbody>
                {invoices.map((invoice) => (
                  <tr key={invoice.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3 font-semibold tabular-nums">
                      <Link href={`/business/invoices/${invoice.id}`} className="underline underline-offset-4">
                        {invoiceLabel(invoice.number)}
                      </Link>
                    </td>
                    {manage ? <td className="px-4 py-3">{invoice.organisationName}</td> : null}
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatIsoDate(invoice.periodStart)} – {formatIsoDate(invoice.periodEnd)}
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      {invoice.jobs}
                      {invoice.disputedJobs > 0 ? (
                        <span className="text-muted-foreground"> ({invoice.disputedJobs} disputed)</span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-end font-semibold tabular-nums">{formatMoney(invoice.amountCents)}</td>
                    <td className="px-4 py-3">
                      {invoice.status === "paid" ? (
                        <Pill tone="green">Paid</Pill>
                      ) : (
                        <Pill tone="amber">Due {formatIsoDate(invoice.dueOn)}</Pill>
                      )}
                    </td>
                    {manage ? (
                      <td className="px-4 py-3">{invoice.status === "open" ? <MarkPaidButton invoiceId={invoice.id} /> : null}</td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="mt-4 flex items-start gap-2 text-sm text-muted-foreground">
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        Each invoice lists every job with its time, route and agreed price. Open a job to dispute a line.
      </p>

      {manage ? <CreateInvoiceForm organisations={organisations.map(({ id, name }) => ({ id, name }))} /> : null}
    </PortalShell>
  );
}

import { Download } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { ConsoleShell } from "@/components/admin/console/shell";
import { EmptyState, Panel, Stat, StatusDot } from "@/components/admin/console/ui";
import { CreateInvoiceForm } from "@/components/admin/create-invoice-form";
import { PageLoading } from "@/components/admin/page-loading";
import { buttonVariants } from "@/components/ui/button";
import { fill } from "@/lib/admin/i18n/config";
import { getAdminI18n } from "@/lib/admin/i18n/server";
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
  const { t, locale } = await getAdminI18n();
  const i = t.invoices.list;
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
      title={i.title}
      description={i.description}
      actions={
        <Link href="/business/invoices/export" prefetch={false} download className={buttonVariants({ variant: "outline", size: "touch" })}>
          <Download aria-hidden="true" />
          {i.exportCsv}
        </Link>
      }
    >
      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat label={i.openBalance} value={formatMoney(openBalance, locale)} footer={fill(open.length === 1 ? i.openInvoiceOne : i.openInvoiceOther, { n: open.length })} />
        <Stat label={i.jobsBilled} value={billedJobs} footer={i.lastSixMonths} />
        <Stat
          label={i.disputedJobs}
          value={disputedJobs}
          tone={disputedJobs > 0 ? "alert" : "default"}
          footer={i.disputedFooter}
        />
      </dl>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-start">
        <Panel>
          {invoices.length === 0 ? (
            <EmptyState title={i.emptyTitle}>{i.emptyBody}</EmptyState>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
                    <th scope="col" className="px-4 py-2.5 text-start font-medium">{i.colInvoice}</th>
                    <th scope="col" className="px-4 py-2.5 text-start font-medium">{i.colBusiness}</th>
                    <th scope="col" className="px-4 py-2.5 text-start font-medium">{i.colPeriod}</th>
                    <th scope="col" className="px-4 py-2.5 text-end font-medium">{i.colJobs}</th>
                    <th scope="col" className="px-4 py-2.5 text-end font-medium">{i.colAmount}</th>
                    <th scope="col" className="px-4 py-2.5 text-start font-medium">{i.colStatus}</th>
                    <th scope="col" className="px-4 py-2.5">
                      <span className="sr-only">{i.colActions}</span>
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
                        {formatIsoDate(invoice.periodStart, locale)} – {formatIsoDate(invoice.periodEnd, locale)}
                      </td>
                      <td className="px-4 py-3 text-end tabular-nums">
                        {invoice.jobs}
                        {invoice.disputedJobs > 0 ? (
                          <span className="block text-xs text-destructive">{fill(i.disputedCount, { n: invoice.disputedJobs })}</span>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-end font-semibold tabular-nums">{formatMoney(invoice.amountCents, locale)}</td>
                      <td className="px-4 py-3">
                        {invoice.status === "paid" ? (
                          <StatusDot tone="green">{i.paid}</StatusDot>
                        ) : (
                          <StatusDot tone="amber">{fill(i.due, { date: formatIsoDate(invoice.dueOn, locale) })}</StatusDot>
                        )}
                      </td>
                      <td className="px-4 py-3 text-end">
                        <Link href={`/admin/invoices/${invoice.id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
                          {invoice.status === "open" ? i.openAndRecord : i.open}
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

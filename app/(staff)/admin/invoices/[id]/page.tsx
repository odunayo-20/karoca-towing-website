import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { ConsoleShell } from "@/components/admin/console/shell";
import { Panel, StatusDot } from "@/components/admin/console/ui";
import { PageLoading } from "@/components/admin/page-loading";
import { buttonVariants } from "@/components/ui/button";
import {
  formatDateTime,
  formatIsoDate,
  formatMoney,
  situationLabels,
  vehicleLabels,
} from "@/lib/admin/format";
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
  const total = lines.filter((line) => !line.disputedAt).reduce((sum, line) => sum + (line.priceCents ?? 0), 0);

  return (
    <ConsoleShell
      user={user}
      page="invoices"
      title={invoiceLabel(invoice.number)}
      description={`${invoice.organisationName} · ${formatIsoDate(invoice.periodStart)} – ${formatIsoDate(invoice.periodEnd)} · due ${formatIsoDate(invoice.dueOn)}`}
      actions={
        <>
          <StatusDot tone={invoice.status === "paid" ? "green" : "amber"}>{invoice.status === "paid" ? "Paid" : "Open"}</StatusDot>
          <Link href="/admin/invoices" className={buttonVariants({ variant: "outline", size: "touch" })}>
            <ArrowLeft aria-hidden="true" />
            All invoices
          </Link>
        </>
      }
    >
      <Panel>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
                <th scope="col" className="px-4 py-2.5 text-start font-medium">Job</th>
                <th scope="col" className="px-4 py-2.5 text-start font-medium">Completed</th>
                <th scope="col" className="px-4 py-2.5 text-start font-medium">Route</th>
                <th scope="col" className="px-4 py-2.5 text-end font-medium">Price</th>
              </tr>
            </thead>
            <tbody>
              {lines.map((line) => (
                <tr key={line.id} className="border-b border-border">
                  <td className="px-4 py-3 font-semibold tabular-nums">
                    <Link href={`/admin/jobs?job=${line.id}`} className="underline-offset-4 hover:underline">
                      #{line.reference}
                    </Link>
                    <span className="block text-xs font-normal text-muted-foreground">
                      {vehicleLabels[line.vehicleType]} · {situationLabels[line.situation]}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap tabular-nums">{line.completedAt ? formatDateTime(line.completedAt) : "–"}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {line.pickupAddress}
                    {line.destinationAddress ? ` → ${line.destinationAddress}` : ""}
                  </td>
                  <td className="px-4 py-3 text-end tabular-nums">
                    {line.priceCents === null ? "–" : formatMoney(line.priceCents)}
                    {line.disputedAt ? <span className="block text-xs font-semibold text-destructive">Disputed</span> : null}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" colSpan={3} className="px-4 py-3 text-end font-medium">
                  Total due
                </th>
                <td className="px-4 py-3 text-end text-lg font-semibold tabular-nums">{formatMoney(total)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Panel>
    </ConsoleShell>
  );
}

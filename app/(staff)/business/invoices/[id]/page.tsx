import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { PageLoading } from "@/components/admin/page-loading";
import { PortalShell } from "@/components/admin/portal-shell";
import { Pill } from "@/components/admin/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { formatDateTime, formatIsoDate, formatMoney, situationLabels, vehicleLabels } from "@/lib/admin/format";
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
  const total = lines.filter((line) => !line.disputedAt).reduce((sum, line) => sum + (line.priceCents ?? 0), 0);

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
      <p className="mb-4 text-muted-foreground">
        {invoice.organisationName} · {formatIsoDate(invoice.periodStart)} – {formatIsoDate(invoice.periodEnd)} · due{" "}
        {formatIsoDate(invoice.dueOn)}{" "}
        {invoice.status === "paid" ? <Pill tone="green">Paid</Pill> : <Pill tone="amber">Open</Pill>}
      </p>
      <section aria-label="Jobs on this invoice" className="overflow-x-auto rounded-2xl bg-background shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-xs tracking-wide text-muted-foreground uppercase">
              <th scope="col" className="px-4 py-3 text-start font-semibold">Job</th>
              <th scope="col" className="px-4 py-3 text-start font-semibold">Completed</th>
              <th scope="col" className="px-4 py-3 text-start font-semibold">Route</th>
              <th scope="col" className="px-4 py-3 text-end font-semibold">Price</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line) => (
              <tr key={line.id} className="border-b border-border">
                <td className="px-4 py-3 font-semibold tabular-nums">
                  <Link href={`/business/jobs/${line.id}`} className="underline underline-offset-4">
                    #{line.reference}
                  </Link>
                  <span className="block text-xs font-normal text-muted-foreground">
                    {vehicleLabels[line.vehicleType]} · {situationLabels[line.situation]}
                  </span>
                </td>
                <td className="px-4 py-3 tabular-nums">{line.completedAt ? formatDateTime(line.completedAt) : "–"}</td>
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
              <th scope="row" colSpan={3} className="px-4 py-3 text-end font-semibold">
                Total due
              </th>
              <td className="px-4 py-3 text-end text-lg font-bold tabular-nums">{formatMoney(total)}</td>
            </tr>
          </tfoot>
        </table>
      </section>
    </PortalShell>
  );
}

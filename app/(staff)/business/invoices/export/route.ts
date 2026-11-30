import { and, desc, eq, isNotNull } from "drizzle-orm";

import { csvCell } from "@/lib/admin/format";
import { invoiceLabel, invoiceScope } from "@/lib/admin/invoices";
import { canManageInvoices, isStaff } from "@/lib/auth/guard";
import { getSessionUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { invoices, organisations, towRequests } from "@/lib/db/schema";

/** Every invoiced job as CSV: ISO dates, prices in euro with a decimal point. */
export async function GET() {
  const user = await getSessionUser();
  const allowed = user && (canManageInvoices(user) || (!isStaff(user) && user.role === "admin"));
  if (!user || !allowed) return new Response("Not allowed", { status: 403 });
  const db = getDb();
  if (!db) return new Response("The database is not available", { status: 503 });

  const rows = await db
    .select({
      number: invoices.number,
      organisation: organisations.name,
      periodStart: invoices.periodStart,
      periodEnd: invoices.periodEnd,
      status: invoices.status,
      reference: towRequests.reference,
      completedAt: towRequests.completedAt,
      pickup: towRequests.pickupAddress,
      destination: towRequests.destinationAddress,
      priceCents: towRequests.priceCents,
      disputed: towRequests.disputedAt,
    })
    .from(towRequests)
    .innerJoin(invoices, eq(invoices.id, towRequests.invoiceId))
    .innerJoin(organisations, eq(organisations.id, invoices.organisationId))
    .where(and(invoiceScope(user), isNotNull(towRequests.invoiceId)))
    .orderBy(desc(invoices.number), towRequests.completedAt);

  const header = ["invoice", "customer", "period_start", "period_end", "invoice_status", "job", "completed_at", "pickup", "destination", "price_eur", "disputed"];
  const lines = rows.map((row) =>
    [
      invoiceLabel(row.number),
      row.organisation,
      row.periodStart,
      row.periodEnd,
      row.status,
      row.reference,
      row.completedAt?.toISOString() ?? "",
      row.pickup,
      row.destination,
      row.priceCents === null ? "" : (row.priceCents / 100).toFixed(2),
      row.disputed ? "yes" : "no",
    ]
      .map(csvCell)
      .join(","),
  );

  return new Response([header.join(","), ...lines].join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="invoices.csv"',
      "Cache-Control": "no-store",
    },
  });
}

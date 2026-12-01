import "server-only";

import { and, desc, eq, gte, sql, type SQL } from "drizzle-orm";

import { isStaff } from "@/lib/auth/guard";
import type { SessionUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { isUuid } from "@/lib/uuid";
import { invoices, organisations, towRequests, users } from "@/lib/db/schema";

/** "INV-0004" */
export const invoiceLabel = (number: number) => `INV-${String(number).padStart(4, "0")}`;

/** Which invoices a user may see: staff all, a business user only their company's. */
export function invoiceScope(user: SessionUser): SQL | undefined {
  return isStaff(user) ? undefined : eq(invoices.organisationId, user.organisationId!);
}

export interface InvoiceSummary {
  id: string;
  number: number;
  organisationName: string;
  periodStart: string;
  periodEnd: string;
  dueOn: string;
  status: "open" | "paid";
  /** All jobs on the invoice. */
  jobs: number;
  disputedJobs: number;
  /** Euro cents of the jobs that are not disputed. */
  amountCents: number;
}

export async function listInvoices(scope: SQL | undefined, since: Date): Promise<InvoiceSummary[]> {
  const db = getDb();
  if (!db) return [];
  return db
    .select({
      id: invoices.id,
      number: invoices.number,
      organisationName: organisations.name,
      periodStart: invoices.periodStart,
      periodEnd: invoices.periodEnd,
      dueOn: invoices.dueOn,
      status: invoices.status,
      jobs: sql<number>`count(${towRequests.id})::int`,
      disputedJobs: sql<number>`count(${towRequests.disputedAt})::int`,
      amountCents: sql<number>`coalesce(sum(${towRequests.priceCents}) filter (where ${towRequests.disputedAt} is null), 0)::int`,
    })
    .from(invoices)
    .innerJoin(organisations, eq(organisations.id, invoices.organisationId))
    .leftJoin(towRequests, eq(towRequests.invoiceId, invoices.id))
    .where(and(scope, gte(invoices.createdAt, since)))
    .groupBy(invoices.id, organisations.name)
    .orderBy(desc(invoices.number));
}

export async function getInvoice(id: string, scope: SQL | undefined) {
  const db = getDb();
  if (!db || !isUuid(id)) return null;
  const [invoice] = await db
    .select({
      id: invoices.id,
      number: invoices.number,
      organisationName: organisations.name,
      organisationAddress: organisations.address,
      organisationTaxId: organisations.taxId,
      periodStart: invoices.periodStart,
      periodEnd: invoices.periodEnd,
      dueOn: invoices.dueOn,
      status: invoices.status,
      createdAt: invoices.createdAt,
      paidOn: invoices.paidOn,
      paymentReference: invoices.paymentReference,
      paidByName: users.name,
    })
    .from(invoices)
    .innerJoin(organisations, eq(organisations.id, invoices.organisationId))
    .leftJoin(users, eq(users.id, invoices.paidBy))
    .where(and(eq(invoices.id, id), scope))
    .limit(1);
  if (!invoice) return null;
  const lines = await db
    .select()
    .from(towRequests)
    .where(eq(towRequests.invoiceId, invoice.id))
    .orderBy(towRequests.completedAt);
  return { invoice, lines };
}

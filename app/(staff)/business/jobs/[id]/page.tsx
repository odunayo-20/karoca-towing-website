import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PageLoading } from "@/components/admin/page-loading";
import { PortalShell } from "@/components/admin/portal-shell";
import { DisputeControls } from "@/components/admin/dispute-controls";
import { JobDetails } from "@/components/admin/job-details";
import { buttonVariants } from "@/components/ui/button";
import { currentTime } from "@/lib/admin/format";
import { getJob, getJobEvents, isLate, jobScope, listOrganisations } from "@/lib/admin/jobs";
import { canManageInvoices, isStaff, requirePortalUser } from "@/lib/auth/guard";
import { getDb } from "@/lib/db/client";
import { eq } from "drizzle-orm";
import { invoices } from "@/lib/db/schema";

export const metadata = { title: "Job" };

export default function BusinessJobPage({ params }: PageProps<"/business/jobs/[id]">) {
  return (
    <PageLoading>
      <BusinessJobPageContent params={params} />
    </PageLoading>
  );
}

async function BusinessJobPageContent({ params }: Pick<PageProps<"/business/jobs/[id]">, "params">) {
  const { id } = await params;
  const user = await requirePortalUser(`/admin/jobs?job=${id}`);
  const job = await getJob(id, jobScope(user, true));
  if (!job) notFound();
  const [events, organisations] = await Promise.all([getJobEvents(job.id, "customer"), listOrganisations()]);
  const organisation = organisations.find((item) => item.id === job.organisationId);

  let invoiceNumber: number | null = null;
  let invoicePaid = false;
  const db = getDb();
  if (db && job.invoiceId) {
    const [invoice] = await db
      .select({ number: invoices.number, status: invoices.status })
      .from(invoices)
      .where(eq(invoices.id, job.invoiceId))
      .limit(1);
    invoiceNumber = invoice?.number ?? null;
    invoicePaid = invoice?.status === "paid";
  }

  const canDispute = !isStaff(user) && user.role === "admin" && invoiceNumber !== null && !invoicePaid && !job.disputedAt;

  return (
    <PortalShell
      user={user}
      page="overview"
      title={`Job #${job.reference}`}
      actions={
        <Link href="/business/overview" className={buttonVariants({ variant: "outline", size: "touch" })}>
          <ArrowLeft aria-hidden="true" />
          Back to overview
        </Link>
      }
    >
      <div className="mx-auto max-w-2xl">
        <JobDetails
          job={job}
          events={events}
          late={isLate(job, organisation?.targetArrivalMinutes ?? null, currentTime())}
          organisationName={organisation?.name}
          now={currentTime()}
        >
          {invoiceNumber !== null ? (
            <p className="rounded-xl bg-muted p-3 text-sm">
              On invoice <strong>INV-{String(invoiceNumber).padStart(4, "0")}</strong>
              {invoicePaid ? " (paid)." : "."}
            </p>
          ) : null}
          {canDispute ? <DisputeControls jobId={job.id} mode="dispute" /> : null}
          {job.disputedAt && canManageInvoices(user) ? <DisputeControls jobId={job.id} mode="resolve" /> : null}
        </JobDetails>
      </div>
    </PortalShell>
  );
}

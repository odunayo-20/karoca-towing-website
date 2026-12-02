import enSite from "@/lib/i18n/messages/en";
import { Plus } from "lucide-react";
import Link from "next/link";

import { PageLoading } from "@/components/admin/page-loading";
import { PortalShell } from "@/components/admin/portal-shell";
import { AutoRefresh } from "@/components/admin/auto-refresh";
import { JobsMap, type MapJob } from "@/components/admin/jobs-map";
import { StatusBadge } from "@/components/admin/status-badge";
import { buttonVariants } from "@/components/ui/button";
import {
  currentTime,
  formatDateTime,
  formatMoney,
  minutesBetween,
  statusTone,
} from "@/lib/admin/format";
import { isLate, jobScope, listJobs, listOrganisations, overviewStats } from "@/lib/admin/jobs";
import { activeStatuses } from "@/lib/admin/options";
import { canEditJobs, isStaff, requirePortalUser } from "@/lib/auth/guard";
import { cn } from "@/lib/utils";

export const metadata = { title: "Overview" };

function Kpi({ label, value, note, alert = false }: { label: string; value: string; note: string; alert?: boolean }) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl bg-background p-4 shadow-sm">
      <dt className="text-sm font-semibold text-muted-foreground">{label}</dt>
      <dd className="text-3xl font-bold tracking-tight tabular-nums">{value}</dd>
      <dd className={cn("text-sm", alert ? "font-semibold text-destructive" : "text-muted-foreground")}>{note}</dd>
    </div>
  );
}

export default function OverviewPage() {
  return (
    <PageLoading>
      <OverviewPageContent />
    </PageLoading>
  );
}

async function OverviewPageContent() {
  const user = await requirePortalUser("/admin");
  // Staff see every business customer's jobs; a business user sees their own company's.
  const scope = jobScope(user, true);
  const target = user.targetArrivalMinutes;
  const [stats, current, recent, organisations] = await Promise.all([
    overviewStats(scope, target),
    listJobs({ scope, tab: "active", limit: 100 }),
    listJobs({ scope, tab: "new", limit: 100 }),
    listOrganisations(),
  ]);
  // Each business customer has its own arrival target; staff see them all.
  const targets = new Map(organisations.map((item) => [item.id, item.targetArrivalMinutes]));
  const now = currentTime();
  const done = await listJobs({ scope, tab: "done", limit: 8 });

  // Open jobs first, late ones on top, then the latest finished jobs.
  const open = [...recent, ...current];
  const late = (job: (typeof open)[number]) =>
    isLate(job, job.organisationId ? (targets.get(job.organisationId) ?? null) : null, now);
  const rows = [...open.sort((a, b) => Number(late(b)) - Number(late(a)) || b.createdAt.getTime() - a.createdAt.getTime()), ...done].slice(0, 12);

  const mapJobs: MapJob[] = open.flatMap((job) =>
    job.pickupLat !== null && job.pickupLng !== null
      ? [
          {
            id: job.id,
            reference: job.reference,
            lat: job.pickupLat,
            lng: job.pickupLng,
            tone: late(job) ? ("red" as const) : statusTone[job.status],
            href: `/business/jobs/${job.id}`,
          },
        ]
      : [],
  );

  return (
    <PortalShell
      user={user}
      page="overview"
      title={isStaff(user) ? "Business jobs" : "Overview"}
      actions={
        <>
          <AutoRefresh />
          {canEditJobs(user) ? (
            <Link href="/business/jobs/new" className={buttonVariants({ size: "touch" })}>
              <Plus aria-hidden="true" />
              Create job
            </Link>
          ) : null}
        </>
      }
    >
      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          label="Active jobs"
          value={String(stats.active)}
          note={stats.late > 0 ? `${stats.late} late` : "None late"}
          alert={stats.late > 0}
        />
        <Kpi
          label="Average arrival"
          value={stats.averageArrival === null ? "–" : `${stats.averageArrival} min`}
          note={
            target === null
              ? "No target set"
              : stats.averageArrival === null
                ? `Target ${target} min`
                : `Target ${target} min`
          }
        />
        <Kpi
          label="On-time rate"
          value={stats.onTimeRate === null ? "–" : `${stats.onTimeRate}%`}
          note={target === null ? "Needs an arrival target" : "This month"}
        />
        <Kpi label="Spend this month" value={formatMoney(stats.spendCents)} note="Completed jobs at the agreed price" />
      </dl>

      <div className="mt-6 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_28rem] xl:items-start">
        <section aria-label="Jobs" className="overflow-hidden rounded-2xl bg-background shadow-sm">
          <h2 className="px-4 pt-4 text-lg font-bold">Jobs now</h2>
          {rows.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted-foreground">No jobs yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-start text-xs tracking-wide text-muted-foreground uppercase">
                    <th scope="col" className="px-4 py-3 text-start font-semibold">Job</th>
                    <th scope="col" className="px-4 py-3 text-start font-semibold">Customer</th>
                    <th scope="col" className="px-4 py-3 text-start font-semibold">Pickup</th>
                    <th scope="col" className="px-4 py-3 text-start font-semibold">Status</th>
                    <th scope="col" className="px-4 py-3 text-start font-semibold">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((job) => {
                    const isOpen = job.status === "new" || activeStatuses.some((status) => status === job.status);
                    return (
                      <tr key={job.id} className={cn("border-b border-border last:border-0", late(job) && "bg-destructive/5")}>
                        <td className="px-4 py-3 font-semibold tabular-nums">
                          <Link href={`/business/jobs/${job.id}`} className="underline underline-offset-4">
                            #{job.reference}
                          </Link>
                          <span className="block text-xs font-normal text-muted-foreground">{enSite.requestPage.details.vehicles[job.vehicleType]}</span>
                        </td>
                        <td className="px-4 py-3">{job.customerName}</td>
                        <td className="max-w-64 px-4 py-3 text-muted-foreground">
                          <span className="line-clamp-2">{job.pickupAddress}</span>
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={job.status} late={late(job)} />
                        </td>
                        <td className="px-4 py-3 text-muted-foreground tabular-nums">
                          {isOpen ? `${minutesBetween(job.createdAt, now)} min waiting` : formatDateTime(job.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <JobsMap jobs={mapJobs} selectedId={null} label="Map of open jobs" className="h-96 xl:sticky xl:top-6 xl:h-[32rem]" />
      </div>
    </PortalShell>
  );
}

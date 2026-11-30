import { Plus } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { AutoRefresh } from "@/components/admin/auto-refresh";
import { JobControls } from "@/components/admin/job-controls";
import { JobDetails } from "@/components/admin/job-details";
import { dispatchHref, JobList } from "@/components/admin/job-list";
import { JobsMap, type MapJob } from "@/components/admin/jobs-map";
import { buttonVariants } from "@/components/ui/button";
import { currentTime, statusTone } from "@/lib/admin/format";
import {
  countJobsByTab,
  getJob,
  getJobEvents,
  isLate,
  jobScope,
  jobTabs,
  listJobs,
  listOrganisations,
  type JobTab,
} from "@/lib/admin/jobs";
import { canEditJobs, requireStaff } from "@/lib/auth/guard";

export const metadata = { title: "Live jobs" };

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";

/** The data depends on the request, so it streams in behind its own boundary. */
export default function DispatchPage({ searchParams }: PageProps<"/dispatch">) {
  return (
    <Suspense fallback={<p className="p-6 text-muted-foreground">Loading jobs…</p>}>
      <Dispatch searchParams={searchParams} />
    </Suspense>
  );
}

async function Dispatch({ searchParams }: Pick<PageProps<"/dispatch">, "searchParams">) {
  const user = await requireStaff();
  const query = await searchParams;
  const tab: JobTab = jobTabs.find((item) => item === first(query.tab)) ?? "new";
  const search = first(query.q).slice(0, 80);
  const selectedParam = first(query.job);

  const scope = jobScope(user);
  const [jobs, counts, selected, organisations] = await Promise.all([
    listJobs({ scope, tab, search }),
    countJobsByTab(scope),
    getJob(selectedParam, scope),
    listOrganisations(),
  ]);
  const events = selected ? await getJobEvents(selected.id) : [];
  const now = currentTime();

  const targets = new Map(organisations.map((organisation) => [organisation.id, organisation.targetArrivalMinutes]));
  const targetOf = (organisationId: string | null) =>
    organisationId ? (targets.get(organisationId) ?? null) : null;
  const lateIds = new Set(jobs.filter((job) => isLate(job, targetOf(job.organisationId), now)).map((job) => job.id));

  const mapJobs: MapJob[] = jobs.flatMap((job) =>
    job.pickupLat !== null && job.pickupLng !== null
      ? [
          {
            id: job.id,
            reference: job.reference,
            lat: job.pickupLat,
            lng: job.pickupLng,
            tone: lateIds.has(job.id) ? ("red" as const) : statusTone[job.status],
            href: dispatchHref({ tab, q: search, job: job.id }),
          },
        ]
      : [],
  );
  const organisationName = (id: string | null) => organisations.find((item) => item.id === id)?.name ?? null;

  return (
    <AdminShell
      user={user}
      page="dispatch"
      title="Live jobs"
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
      <div className="grid gap-4 lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start 2xl:grid-cols-[20rem_minmax(0,1fr)_26rem]">
        <JobList
          jobs={jobs}
          counts={counts}
          tab={tab}
          search={search}
          selectedId={selected?.id ?? null}
          lateIds={lateIds}
          now={now}
        />

        <JobsMap
          jobs={mapJobs}
          selectedId={selected?.id ?? null}
          label="Map of the jobs in this list"
          className="h-80 lg:h-96 2xl:sticky 2xl:top-6 2xl:h-[calc(100vh-7rem)]"
        />

        <div className="order-first lg:order-none">
          {selected ? (
            <JobDetails
              job={selected}
              events={events}
              late={lateIds.has(selected.id) || isLate(selected, targetOf(selected.organisationId), now)}
              organisationName={organisationName(selected.organisationId)}
              now={now}
            >
              {canEditJobs(user) ? (
                <JobControls
                  key={`${selected.id}-${selected.status}-${selected.priceCents}-${selected.driverName}`}
                  jobId={selected.id}
                  status={selected.status}
                  priceText={selected.priceCents === null ? "" : String(selected.priceCents / 100)}
                  hasPrice={selected.priceCents !== null}
                  priceLocked={selected.invoiceId !== null}
                  driverName={selected.driverName ?? ""}
                />
              ) : (
                <p className="rounded-xl bg-muted p-3 text-sm text-muted-foreground">
                  You can look at jobs but not change them.
                </p>
              )}
            </JobDetails>
          ) : (
            <p className="rounded-2xl bg-background p-6 text-center text-sm text-muted-foreground shadow-sm">
              Choose a job in the list or on the map to see its details.
            </p>
          )}
        </div>
      </div>
    </AdminShell>
  );
}

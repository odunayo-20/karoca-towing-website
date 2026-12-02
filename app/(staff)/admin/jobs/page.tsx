import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import Link from "next/link";

import { PageLoading } from "@/components/admin/page-loading";
import { AutoRefresh } from "@/components/admin/auto-refresh";
import { ConsoleShell } from "@/components/admin/console/shell";
import { EmptyState, Panel, StatusDot } from "@/components/admin/console/ui";
import { JobControls } from "@/components/admin/job-controls";
import { JobDetails } from "@/components/admin/job-details";
import { buttonVariants } from "@/components/ui/button";
import { currentTime, formatMoney, statusTone, timeAgo } from "@/lib/admin/format";
import { fill } from "@/lib/admin/i18n/config";
import { getAdminI18n } from "@/lib/admin/i18n/server";
import { activeDrivers } from "@/lib/admin/drivers";
import { getJob, getJobEvents, isLate, listOrganisations } from "@/lib/admin/jobs";
import { jobsHref, pageSize, queryJobs, readFilters, type SortKey } from "@/lib/admin/jobs-table";
import { jobSources, jobStatuses } from "@/lib/admin/options";
import { canEditJobs, requireStaff } from "@/lib/auth/guard";
import { cn } from "@/lib/utils";

export const metadata = { title: "Jobs" };

export default function AdminJobsPage({ searchParams }: PageProps<"/admin/jobs">) {
  return (
    <PageLoading layout="table">
      <AdminJobs searchParams={searchParams} />
    </PageLoading>
  );
}

const selectClass =
  "h-9 rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40";

async function AdminJobs({ searchParams }: Pick<PageProps<"/admin/jobs">, "searchParams">) {
  const user = await requireStaff();
  const { t, locale } = await getAdminI18n();
  const l = t.jobs.list;
  const query = await searchParams;
  const filters = readFilters(query);
  const selectedId = (Array.isArray(query.job) ? query.job[0] : query.job) ?? "";

  const [{ rows, total }, organisations, selected, drivers] = await Promise.all([
    queryJobs(filters),
    listOrganisations(),
    getJob(selectedId, undefined),
    activeDrivers(),
  ]);
  const events = selected ? await getJobEvents(selected.id) : [];
  const now = currentTime();
  const targets = new Map(organisations.map((item) => [item.id, item.targetArrivalMinutes]));
  const targetOf = (id: string | null) => (id ? (targets.get(id) ?? null) : null);

  const pages = Math.max(1, Math.ceil(total / pageSize));
  const firstShown = total === 0 ? 0 : (filters.page - 1) * pageSize + 1;
  const lastShown = Math.min(total, filters.page * pageSize);
  const hasFilters = Boolean(
    filters.statuses.length || filters.source || filters.organisationId || filters.search || filters.from || filters.to,
  );

  const sortLink = (key: SortKey, label: string, align: "start" | "end" = "start") => {
    const active = filters.sort === key;
    const nextDir = active && filters.dir === "desc" ? "asc" : "desc";
    return (
      <th
        scope="col"
        aria-sort={active ? (filters.dir === "asc" ? "ascending" : "descending") : undefined}
        className={cn("px-4 py-2.5 font-medium", align === "end" ? "text-end" : "text-start")}
      >
        <Link
          href={jobsHref(filters, { sort: key, dir: nextDir })}
          className="inline-flex items-center gap-1 hover:text-foreground"
        >
          {label}
          {active ? (
            filters.dir === "asc" ? <ArrowUp aria-hidden="true" className="size-3" /> : <ArrowDown aria-hidden="true" className="size-3" />
          ) : null}
        </Link>
      </th>
    );
  };

  return (
    <ConsoleShell
      user={user}
      page="jobs"
      title={l.title}
      description={fill(hasFilters ? (total === 1 ? l.filteredOne : l.filteredOther) : total === 1 ? l.totalOne : l.totalOther, { n: total })}
      actions={
        <>
          <AutoRefresh />
          {canEditJobs(user) ? (
            <Link href="/admin/jobs/new" className={buttonVariants({ size: "touch" })}>
              <Plus aria-hidden="true" />
              {l.newJob}
            </Link>
          ) : null}
        </>
      }
    >
      <form action="/admin/jobs" role="search" className="mb-4 flex flex-wrap items-end gap-3 rounded-xl border border-border bg-background p-3">
        <label className="flex min-w-48 flex-1 flex-col gap-1 text-xs font-medium text-muted-foreground">
          {l.search}
          <input name="q" type="search" defaultValue={filters.search} placeholder={l.searchPlaceholder} className={cn(selectClass, "text-foreground")} />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
          {l.status}
          <select name="status" defaultValue={filters.statuses.join(",")} className={cn(selectClass, "text-foreground")}>
            <option value="">{l.all}</option>
            {jobStatuses.map((status) => (
              <option key={status} value={status}>
                {t.common.status[status]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
          {l.source}
          <select name="source" defaultValue={filters.source ?? ""} className={cn(selectClass, "text-foreground")}>
            <option value="">{l.all}</option>
            {jobSources.map((source) => (
              <option key={source} value={source}>
                {t.common.source[source]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
          {l.business}
          <select name="org" defaultValue={filters.organisationId ?? ""} className={cn(selectClass, "max-w-44 text-foreground")}>
            <option value="">{l.all}</option>
            {organisations.map((organisation) => (
              <option key={organisation.id} value={organisation.id}>
                {organisation.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
          {l.from}
          <input name="from" type="date" defaultValue={filters.from ?? ""} className={cn(selectClass, "text-foreground")} />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
          {l.to}
          <input name="to" type="date" defaultValue={filters.to ?? ""} className={cn(selectClass, "text-foreground")} />
        </label>
        <button type="submit" className={buttonVariants({ variant: "default", size: "touch" })}>
          {l.apply}
        </button>
        {hasFilters ? (
          <Link href="/admin/jobs" className={buttonVariants({ variant: "ghost", size: "touch" })}>
            {l.clear}
          </Link>
        ) : null}
      </form>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_27rem] xl:items-start">
        <Panel>
          {rows.length === 0 ? (
            <EmptyState title={hasFilters ? l.emptyFiltered : l.emptyNone}>
              {hasFilters ? l.emptyFilteredHint : l.emptyNoneHint}
            </EmptyState>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
                    <th scope="col" className="px-4 py-2.5 text-start font-medium">{l.columns.job}</th>
                    <th scope="col" className="px-4 py-2.5 text-start font-medium">{l.columns.customer}</th>
                    <th scope="col" className="hidden px-4 py-2.5 text-start font-medium 2xl:table-cell">{l.columns.pickup}</th>
                    <th scope="col" className="hidden px-4 py-2.5 text-start font-medium lg:table-cell">{l.columns.source}</th>
                    {sortLink("status", l.columns.status)}
                    {sortLink("price", l.columns.price, "end")}
                    {sortLink("created", l.columns.requested)}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((job) => {
                    const late = isLate(job, targetOf(job.organisationId), now);
                    return (
                      <tr
                        key={job.id}
                        className={cn(
                          "relative border-b border-border last:border-0 hover:bg-muted/50",
                          job.id === selected?.id && "bg-amber-soft hover:bg-amber-soft",
                        )}
                      >
                        <td className="px-4 py-3">
                          <Link
                            href={jobsHref(filters, { job: job.id, page: filters.page > 1 ? String(filters.page) : null })}
                            aria-current={job.id === selected?.id ? "true" : undefined}
                            className="font-semibold tabular-nums after:absolute after:inset-0"
                          >
                            #{job.reference}
                          </Link>
                          <span className="block text-xs text-muted-foreground">
                            {t.vehicles[job.vehicleType]} · {t.situations[job.situation]}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {job.customerName}
                          <span className="block text-xs text-muted-foreground tabular-nums">{job.customerPhone}</span>
                        </td>
                        <td className="hidden max-w-60 px-4 py-3 text-muted-foreground 2xl:table-cell">
                          <span className="line-clamp-2">{job.pickupAddress}</span>
                        </td>
                        <td className="hidden px-4 py-3 lg:table-cell">
                          {job.organisationName ?? t.common.source[job.source]}
                          {job.organisationName ? <span className="block text-xs text-muted-foreground">{t.common.source[job.source]}</span> : null}
                        </td>
                        <td className="px-4 py-3">
                          <StatusDot tone={late ? "red" : statusTone[job.status]}>{late ? l.late : t.common.status[job.status]}</StatusDot>
                        </td>
                        <td className="px-4 py-3 text-end tabular-nums">{job.priceCents === null ? <span className="text-muted-foreground">–</span> : formatMoney(job.priceCents, locale)}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">{timeAgo(job.createdAt, now, t.common.time)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {total > 0 ? (
            <nav aria-label={l.pagesAria} className="flex items-center justify-between gap-3 border-t border-border px-4 py-3 text-sm">
              <p className="text-muted-foreground tabular-nums">
                {fill(l.range, { from: firstShown, to: lastShown, total })}
              </p>
              <div className="flex gap-2">
                {filters.page > 1 ? (
                  <Link href={jobsHref(filters, { page: String(filters.page - 1) })} className={buttonVariants({ variant: "outline", size: "touch" })}>
                    <ChevronLeft aria-hidden="true" />
                    {l.previous}
                  </Link>
                ) : null}
                {filters.page < pages ? (
                  <Link href={jobsHref(filters, { page: String(filters.page + 1) })} className={buttonVariants({ variant: "outline", size: "touch" })}>
                    {l.next}
                    <ChevronRight aria-hidden="true" />
                  </Link>
                ) : null}
              </div>
            </nav>
          ) : null}
        </Panel>

        {selected ? (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-muted p-3 xl:static xl:z-auto xl:overflow-visible xl:bg-transparent xl:p-0">
            <div className="mx-auto flex max-w-xl flex-col gap-3">
              <Link href={jobsHref(filters)} className={cn(buttonVariants({ variant: "outline", size: "touch" }), "self-end bg-background")}>
                <X aria-hidden="true" />
                {l.close}
              </Link>
              <JobDetails
                job={selected}
                events={events}
                late={isLate(selected, targetOf(selected.organisationId), now)}
                organisationName={organisations.find((item) => item.id === selected.organisationId)?.name}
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
                    drivers={drivers}
                    driverId={selected.driverId}
                    driverName={selected.driverName ?? ""}
                    canDelete={user.role === "admin"}
                  />
                ) : (
                  <p className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">{l.readOnly}</p>
                )}
              </JobDetails>
            </div>
          </div>
        ) : (
          <p className="hidden rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground xl:block">
            {l.choose}
          </p>
        )}
      </div>
    </ConsoleShell>
  );
}

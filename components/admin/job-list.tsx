import { MapPin, Search } from "lucide-react";
import Link from "next/link";

import { StatusBadge } from "@/components/admin/status-badge";
import { Input } from "@/components/ui/input";
import { situationLabels, timeAgo, vehicleLabels } from "@/lib/admin/format";
import { jobTabs, type Job, type JobTab } from "@/lib/admin/jobs";
import { cn } from "@/lib/utils";

const tabLabels: Record<JobTab, string> = { new: "New", active: "Active", done: "Done" };

/** The address of the dispatcher console with the given tab, search and chosen job. */
export function dispatchHref({ tab, q, job }: { tab: JobTab; q?: string; job?: string | null }) {
  const params = new URLSearchParams({ tab });
  if (q) params.set("q", q);
  if (job) params.set("job", job);
  return `/dispatch?${params.toString()}`;
}

/** Tabs, search and the jobs of the chosen tab. */
export function JobList({
  jobs,
  counts,
  tab,
  search,
  selectedId,
  lateIds,
  now,
}: {
  jobs: Job[];
  counts: Record<JobTab, number>;
  tab: JobTab;
  search: string;
  selectedId: string | null;
  lateIds: ReadonlySet<string>;
  now: number;
}) {
  return (
    <section aria-label="Jobs" className="flex flex-col gap-3 rounded-2xl bg-background p-3 shadow-sm lg:row-span-2 2xl:row-span-1">
      <form action="/dispatch" role="search" className="relative">
        <input type="hidden" name="tab" value={tab} />
        <label htmlFor="job-search" className="sr-only">
          Search job, phone or address
        </label>
        <Search aria-hidden="true" className="pointer-events-none absolute start-3 top-3.5 size-4 text-muted-foreground" />
        <Input
          id="job-search"
          name="q"
          type="search"
          defaultValue={search}
          placeholder="Search job, phone or address"
          className="h-11 ps-9 text-base md:text-base"
        />
      </form>

      <nav aria-label="Job lists" className="flex gap-1 rounded-xl bg-muted p-1">
        {jobTabs.map((item) => (
          <Link
            key={item}
            href={dispatchHref({ tab: item, q: search })}
            aria-current={item === tab ? "page" : undefined}
            className={cn(
              "flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg text-sm font-semibold",
              item === tab ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {tabLabels[item]}
            <span className="tabular-nums text-muted-foreground">{counts[item]}</span>
          </Link>
        ))}
      </nav>

      {jobs.length === 0 ? (
        <p className="px-2 py-6 text-center text-sm text-muted-foreground">
          {search ? "No job matches this search." : "No jobs here."}
        </p>
      ) : (
        <ul className="flex max-h-[60vh] flex-col gap-2 overflow-y-auto lg:max-h-[calc(100vh-14rem)]">
          {jobs.map((job) => (
            <li key={job.id}>
              <Link
                href={dispatchHref({ tab, q: search, job: job.id })}
                aria-current={job.id === selectedId ? "true" : undefined}
                className={cn(
                  "flex flex-col gap-1.5 rounded-xl border p-3 transition-colors hover:bg-muted",
                  job.id === selectedId ? "border-ink bg-amber-soft" : "border-border",
                )}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="font-bold tabular-nums">#{job.reference}</span>
                  <StatusBadge status={job.status} late={lateIds.has(job.id)} />
                </span>
                <span className="text-sm font-medium">
                  {vehicleLabels[job.vehicleType]} · {situationLabels[job.situation]}
                </span>
                <span className="flex items-start gap-1.5 text-sm text-muted-foreground">
                  <MapPin aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                  <span className="line-clamp-2">{job.pickupAddress}</span>
                </span>
                <span className="text-xs text-muted-foreground">{timeAgo(job.createdAt, now)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

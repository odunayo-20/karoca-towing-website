import { AlertTriangle, ArrowRight, CircleDollarSign, Inbox, Receipt, Timer } from "lucide-react";
import Link from "next/link";

import { AutoRefresh } from "@/components/admin/auto-refresh";
import { BreakdownBars, DailyBars } from "@/components/admin/console/charts";
import { ConsoleShell } from "@/components/admin/console/shell";
import { Delta, EmptyState, Panel, Stat } from "@/components/admin/console/ui";
import { JobsMap, type MapJob } from "@/components/admin/jobs-map";
import { PageLoading } from "@/components/admin/page-loading";
import { buttonVariants } from "@/components/ui/button";
import { formatMoney, situationLabels, statusTone, timeAgo } from "@/lib/admin/format";
import { listJobs } from "@/lib/admin/jobs";
import { dashboardData, unnotifiedRequests } from "@/lib/admin/stats";
import { requireStaff } from "@/lib/auth/guard";
import type { Situation } from "@/lib/tow-request/options";

export const metadata = { title: "Overview" };

export default function AdminOverviewPage() {
  return (
    <PageLoading layout="overview">
      <AdminOverview />
    </PageLoading>
  );
}

async function AdminOverview() {
  const user = await requireStaff();
  const [data, fresh, active, unnotified] = await Promise.all([
    dashboardData(),
    listJobs({ scope: undefined, tab: "new", limit: 100 }),
    listJobs({ scope: undefined, tab: "active", limit: 100 }),
    unnotifiedRequests(),
  ]);

  const mapJobs: MapJob[] = [...fresh, ...active].flatMap((job) =>
    job.pickupLat !== null && job.pickupLng !== null
      ? [
          {
            id: job.id,
            reference: job.reference,
            lat: job.pickupLat,
            lng: job.pickupLng,
            tone: statusTone[job.status],
            href: `/admin/jobs?job=${job.id}`,
          },
        ]
      : [],
  );

  const attention = [
    unnotified > 0 && {
      icon: AlertTriangle,
      tone: "alert" as const,
      title: `${unnotified} website ${unnotified === 1 ? "request has" : "requests have"} no alert email`,
      detail: "The request is saved and listed, but the email to the business was not sent. Check the email settings.",
      href: "/admin/jobs?source=website",
    },
    data.waiting > 0 && {
      icon: Timer,
      tone: "alert" as const,
      title: `${data.waiting} ${data.waiting === 1 ? "job is" : "jobs are"} waiting for a driver`,
      detail: data.longestWaitMinutes === null ? "" : `The longest has waited ${data.longestWaitMinutes} min`,
      href: "/admin/jobs?status=new",
    },
    data.unpricedDone > 0 && {
      icon: CircleDollarSign,
      tone: "warn" as const,
      title: `${data.unpricedDone} completed ${data.unpricedDone === 1 ? "job has" : "jobs have"} no price`,
      detail: "They cannot be invoiced until a price is set",
      href: "/admin/jobs?status=completed",
    },
    data.disputed > 0 && {
      icon: AlertTriangle,
      tone: "warn" as const,
      title: `${data.disputed} disputed ${data.disputed === 1 ? "job" : "jobs"}`,
      detail: "Left out of invoice totals until settled",
      href: "/admin/invoices",
    },
    data.newLeads > 0 && {
      icon: Inbox,
      tone: "info" as const,
      title: `${data.newLeads} new demo ${data.newLeads === 1 ? "request" : "requests"} this week`,
      detail: "Companies asking about the business area",
      href: "/admin/leads",
    },
  ].filter((item) => item !== false);

  return (
    <ConsoleShell
      user={user}
      page="overview"
      title="Overview"
      description="What is happening across the dispatch desk right now."
      actions={
        <>
          <AutoRefresh />
          <Link href="/admin/jobs/new" className={buttonVariants({ size: "touch" })}>
            New job
          </Link>
        </>
      }
    >
      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Jobs today"
          value={data.today}
          footer={<Delta current={data.today} previous={data.yesterday} label="vs yesterday" />}
        />
        <Stat
          label="Waiting for a driver"
          value={data.waiting}
          tone={data.waiting > 0 ? "alert" : "default"}
          footer={
            data.waiting === 0
              ? `${data.active} on the road`
              : `Longest wait ${data.longestWaitMinutes ?? 0} min · ${data.active} on the road`
          }
        />
        <Stat
          label="Average arrival"
          value={data.averageArrival === null ? "–" : `${data.averageArrival} min`}
          footer="Request to arrival, last 30 days"
        />
        <Stat
          label="Revenue this month"
          value={formatMoney(data.revenueCents)}
          footer={`Last month ${formatMoney(data.lastMonthRevenueCents)} · open invoices ${formatMoney(data.openBalanceCents)}`}
        />
      </dl>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel title="Jobs per day" description="Last 14 days, today highlighted" className="xl:col-span-2">
          <DailyBars data={data.daily} />
        </Panel>

        <Panel title="Needs attention" description="Things only a person can fix">
          {attention.length === 0 ? (
            <EmptyState title="All clear">Nothing is waiting, unpriced or disputed.</EmptyState>
          ) : (
            <ul className="divide-y divide-border">
              {attention.map((item) => (
                <li key={item.title}>
                  <Link href={item.href} className="group flex items-start gap-3 px-4 py-3 hover:bg-muted/60">
                    <item.icon
                      aria-hidden="true"
                      className={
                        item.tone === "alert"
                          ? "mt-0.5 size-4 shrink-0 text-destructive"
                          : "mt-0.5 size-4 shrink-0 text-muted-foreground"
                      }
                    />
                    <span className="flex-1 text-sm">
                      <span className="block font-medium">{item.title}</span>
                      {item.detail ? <span className="block text-xs text-muted-foreground">{item.detail}</span> : null}
                    </span>
                    <ArrowRight aria-hidden="true" className="mt-0.5 size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel title="Open jobs" description={`${mapJobs.length} on the map`} className="xl:col-span-2" bodyClassName="p-2">
          <JobsMap jobs={mapJobs} selectedId={null} label="Map of open jobs" className="h-96 rounded-lg" />
        </Panel>

        <div className="flex flex-col gap-4">
          <Panel title="What goes wrong" description="Last 30 days">
            {data.bySituation.length === 0 ? (
              <EmptyState title="No jobs yet" />
            ) : (
              <BreakdownBars
                items={data.bySituation.map((row) => ({
                  label: situationLabels[row.situation as Situation] ?? row.situation,
                  count: row.count,
                }))}
              />
            )}
          </Panel>
          <Panel title="Latest activity">
            {data.activity.length === 0 ? (
              <EmptyState title="No activity yet" />
            ) : (
              <ol className="divide-y divide-border">
                {data.activity.map((event) => (
                  <li key={event.id}>
                    <Link href={`/admin/jobs?job=${event.jobId}`} className="block px-4 py-2.5 hover:bg-muted/60">
                      <span className="block text-sm">
                        <span className="font-semibold tabular-nums">#{event.reference}</span> {event.detail}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {timeAgo(event.at)} · {event.who ?? "System"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </Panel>
        </div>
      </div>

      <p className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
        <Receipt aria-hidden="true" className="size-3.5" />
        Revenue counts completed jobs at their agreed price. Times are Zagreb time.
      </p>
    </ConsoleShell>
  );
}

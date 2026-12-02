import { AlertTriangle, ArrowRight, CircleDollarSign, Inbox, Receipt, Timer } from "lucide-react";
import Link from "next/link";

import { AutoRefresh } from "@/components/admin/auto-refresh";
import { BreakdownBars, DailyBars } from "@/components/admin/console/charts";
import { ConsoleShell } from "@/components/admin/console/shell";
import { Delta, EmptyState, Panel, Stat } from "@/components/admin/console/ui";
import { JobsMap, type MapJob } from "@/components/admin/jobs-map";
import { PageLoading } from "@/components/admin/page-loading";
import { buttonVariants } from "@/components/ui/button";
import { formatMoney, statusTone, timeAgo } from "@/lib/admin/format";
import { fill } from "@/lib/admin/i18n/config";
import { getAdminI18n } from "@/lib/admin/i18n/server";
import { isLocale, localeNames } from "@/lib/i18n/config";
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
  const { t, locale } = await getAdminI18n();
  const o = t.overview;
  const plural = (n: number, one: string, other: string) => fill(n === 1 ? one : other, { n });
  const [data, fresh, active, unnotified] = await Promise.all([
    dashboardData(locale),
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
      title: plural(unnotified, o.attention.unnotifiedOne, o.attention.unnotifiedOther),
      detail: o.attention.unnotifiedDetail,
      href: "/admin/jobs?source=website",
    },
    data.waiting > 0 && {
      icon: Timer,
      tone: "alert" as const,
      title: plural(data.waiting, o.attention.waitingOne, o.attention.waitingOther),
      detail: data.longestWaitMinutes === null ? "" : fill(o.attention.longestWait, { minutes: data.longestWaitMinutes }),
      href: "/admin/jobs?status=new",
    },
    data.unpricedDone > 0 && {
      icon: CircleDollarSign,
      tone: "warn" as const,
      title: plural(data.unpricedDone, o.attention.unpricedOne, o.attention.unpricedOther),
      detail: o.attention.unpricedDetail,
      href: "/admin/jobs?status=completed",
    },
    data.disputed > 0 && {
      icon: AlertTriangle,
      tone: "warn" as const,
      title: plural(data.disputed, o.attention.disputedOne, o.attention.disputedOther),
      detail: o.attention.disputedDetail,
      href: "/admin/invoices",
    },
    data.newLeads > 0 && {
      icon: Inbox,
      tone: "info" as const,
      title: plural(data.newLeads, o.attention.leadsOne, o.attention.leadsOther),
      detail: o.attention.leadsDetail,
      href: "/admin/leads",
    },
  ].filter((item) => item !== false);

  return (
    <ConsoleShell
      user={user}
      page="overview"
      title={o.title}
      description={o.description}
      actions={
        <>
          <AutoRefresh />
          <Link href="/admin/jobs/new" className={buttonVariants({ size: "touch" })}>
            {o.newJob}
          </Link>
        </>
      }
    >
      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label={o.stats.jobsToday}
          value={data.today}
          footer={<Delta current={data.today} previous={data.yesterday} label={o.stats.vsYesterday} />}
        />
        <Stat
          label={o.stats.waiting}
          value={data.waiting}
          tone={data.waiting > 0 ? "alert" : "default"}
          footer={
            data.waiting === 0
              ? fill(o.stats.onTheRoad, { active: data.active })
              : fill(o.stats.longestWaitOnTheRoad, { minutes: data.longestWaitMinutes ?? 0, active: data.active })
          }
        />
        <Stat
          label={o.stats.averageArrival}
          value={data.averageArrival === null ? "–" : fill(o.stats.minutes, { n: data.averageArrival })}
          footer={o.stats.averageArrivalFooter}
        />
        <Stat
          label={o.stats.revenue}
          value={formatMoney(data.revenueCents, locale)}
          footer={fill(o.stats.revenueFooter, {
            last: formatMoney(data.lastMonthRevenueCents, locale),
            open: formatMoney(data.openBalanceCents, locale),
          })}
        />
      </dl>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Panel title={o.daily.title} description={o.daily.description} className="xl:col-span-2">
          <DailyBars data={data.daily} text={o.daily} />
        </Panel>

        <Panel title={o.attention.title} description={o.attention.description}>
          {attention.length === 0 ? (
            <EmptyState title={o.attention.allClear}>{o.attention.allClearDetail}</EmptyState>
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

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Panel title={o.map.title} description={fill(o.map.description, { n: mapJobs.length })} className="xl:col-span-2" bodyClassName="p-2">
          <JobsMap jobs={mapJobs} selectedId={null} label={o.map.label} className="h-96 rounded-lg" />
        </Panel>

        <div className="flex flex-col gap-4">
          <Panel title={o.wrong.title} description={o.wrong.description}>
            {data.bySituation.length === 0 ? (
              <EmptyState title={o.wrong.empty} />
            ) : (
              <BreakdownBars
                items={data.bySituation.map((row) => ({
                  label: t.situations[row.situation as Situation] ?? row.situation,
                  count: row.count,
                }))}
              />
            )}
          </Panel>
          <Panel title={o.origin.title} description={o.origin.description}>
            {data.bySource.length === 0 ? (
              <EmptyState title={o.origin.empty} />
            ) : (
              <>
                <h3 className="px-4 pt-3 text-xs font-medium tracking-wide text-muted-foreground uppercase">{o.origin.bySource}</h3>
                <BreakdownBars
                  items={data.bySource.map((row) => ({
                    label: t.common.source[row.source as keyof typeof t.common.source] ?? row.source,
                    count: row.count,
                  }))}
                />
                <h3 className="px-4 text-xs font-medium tracking-wide text-muted-foreground uppercase">{o.origin.byLanguage}</h3>
                <BreakdownBars
                  items={data.byLocale.map((row) => ({
                    label: isLocale(row.locale) ? localeNames[row.locale] : o.origin.unknown,
                    count: row.count,
                  }))}
                />
              </>
            )}
          </Panel>
          <Panel title={o.activity.title}>
            {data.activity.length === 0 ? (
              <EmptyState title={o.activity.empty} />
            ) : (
              <ol className="divide-y divide-border">
                {data.activity.map((event) => (
                  <li key={event.id}>
                    <Link href={`/admin/jobs?job=${event.jobId}`} className="block px-4 py-2.5 hover:bg-muted/60">
                      <span className="block text-sm">
                        <span className="font-semibold tabular-nums">#{event.reference}</span> {event.detail}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {fill(o.activity.meta, { time: timeAgo(event.at, undefined, t.common.time as Parameters<typeof timeAgo>[2]), who: event.who ?? o.activity.system })}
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
        {o.footnote}
      </p>
    </ConsoleShell>
  );
}

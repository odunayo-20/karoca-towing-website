import Link from "next/link";

import {
  ArrivalHistogram,
  ChartTable,
  DemandHeatmap,
  FunnelBars,
  RequestsLine,
} from "@/components/admin/console/analytics-charts";
import { BreakdownBars } from "@/components/admin/console/charts";
import { ConsoleShell } from "@/components/admin/console/shell";
import { Delta, EmptyState, Panel, Stat } from "@/components/admin/console/ui";
import { PageLoading } from "@/components/admin/page-loading";
import { formatMoney } from "@/lib/admin/format";
import { analyticsData, analyticsRanges, isAnalyticsRange, type AnalyticsData } from "@/lib/admin/analytics";
import { arrivalBinCount, arrivalBinSize } from "@/lib/admin/analytics-summary";
import { fill, intlLocales, type Locale } from "@/lib/admin/i18n/config";
import type { AdminDictionary } from "@/lib/admin/i18n/types";
import type { UserRole } from "@/lib/admin/options";
import { getAdminI18n } from "@/lib/admin/i18n/server";
import { requireStaff } from "@/lib/auth/guard";
import { localeNames, isLocale } from "@/lib/i18n/config";
import type { Situation } from "@/lib/tow-request/options";
import { cn } from "@/lib/utils";

export const metadata = { title: "Analytics" };

export default function AdminAnalyticsPage({ searchParams }: PageProps<"/admin/analytics">) {
  return (
    <PageLoading layout="overview">
      <AdminAnalytics searchParams={searchParams} />
    </PageLoading>
  );
}

const percent = (value: number | null) => (value === null ? null : `${(value * 100).toFixed(1)}%`);

async function AdminAnalytics({ searchParams }: Pick<PageProps<"/admin/analytics">, "searchParams">) {
  const user = await requireStaff();
  const { t, locale } = await getAdminI18n();
  const a = t.analytics;
  const requested = Number((await searchParams).range);
  const range = isAnalyticsRange(requested) ? requested : 30;
  const data = await analyticsData(range, intlLocales[locale]);

  return (
    <ConsoleShell
      user={user}
      page="analytics"
      title={a.title}
      description={a.description}
      actions={
        <nav aria-label={a.range.label} className="inline-flex gap-1 rounded-lg bg-muted p-1">
          {analyticsRanges.map((days) => (
            <Link
              key={days}
              href={`/admin/analytics?range=${days}`}
              aria-current={days === range ? "page" : undefined}
              className={cn(
                "inline-flex min-h-9 items-center rounded-md px-3 text-sm font-medium",
                days === range ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {a.range[`d${days}`]}
            </Link>
          ))}
        </nav>
      }
    >
      {data === null ? <EmptyState title={a.unavailable} /> : <AnalyticsBody data={data} t={t} locale={locale} role={user.role} />}
    </ConsoleShell>
  );
}

function AnalyticsBody({ data, t, locale, role }: { data: AnalyticsData; t: AdminDictionary; locale: Locale; role: UserRole }) {
  const a = t.analytics;
  const { current, previous, web } = data;
  const compare = fill(a.vsPrevious, { days: data.range });
  const weekdays = Array.from({ length: 7 }, (_, index) =>
    new Intl.DateTimeFormat(intlLocales[locale], { weekday: "short", timeZone: "UTC" }).format(new Date(Date.UTC(2026, 10, 2 + index))),
  );
  const median = (minutes: number | null) => (minutes === null ? a.kpi.none : fill(a.kpi.minutes, { n: Math.round(minutes) }));
  const binLabel = (from: number) => (from === (arrivalBinCount - 1) * arrivalBinSize ? fill(a.arrival.orMore, { n: from }) : `${from}–${from + arrivalBinSize}`);
  const sourceName = (value: string) => t.common.source[value as keyof typeof t.common.source] ?? value;
  const languageName = (value: string) => (isLocale(value) ? localeNames[value] : value);

  const funnel = web
    ? [
        { label: a.funnel.visited, count: web.visitors },
        { label: a.funnel.opened, count: web.opened },
        ...(["details", "destination", "contact", "review"] as const).map((step) => ({ label: a.funnel.steps[step], count: web.steps[step] ?? 0 })),
        { label: a.funnel.sent, count: web.sent },
        { label: a.funnel.completed, count: data.websiteCompleted },
      ]
    : [];

  return (
    <>
      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Stat
          label={a.kpi.requests}
          value={current.requests}
          footer={<Delta current={current.requests} previous={previous.requests} label={compare} />}
        />
        <Stat label={a.kpi.completion} value={percent(current.completionRate) ?? a.kpi.none} footer={a.kpi.completionNote} />
        <Stat
          label={a.kpi.median}
          value={median(current.medianArrival)}
          footer={
            current.medianArrival !== null && previous.medianArrival !== null ? (
              <Delta current={Math.round(current.medianArrival)} previous={Math.round(previous.medianArrival)} label={compare} goodWhen="down" />
            ) : (
              a.kpi.medianNote
            )
          }
        />
        <Stat
          label={a.kpi.onTarget}
          value={current.onTarget.total === 0 ? a.kpi.none : percent(current.onTarget.met / current.onTarget.total)}
          footer={current.onTarget.total === 0 ? a.kpi.onTargetNone : fill(a.kpi.onTargetNote, current.onTarget)}
        />
        <Stat label={a.kpi.cancel} value={percent(current.cancelRate) ?? a.kpi.none} footer={a.kpi.cancelNote} />
        <Stat
          label={a.kpi.revenue}
          value={formatMoney(current.revenueCents, locale)}
          footer={<Delta current={current.revenueCents} previous={previous.revenueCents} label={compare} />}
        />
      </dl>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel title={a.daily.title} description={a.daily.description} bodyClassName="flex flex-col">
          <RequestsLine days={data.days} text={a.daily} />
          <ChartTable
            summary={a.table.show}
            head={[a.daily.day, a.daily.requests, a.daily.completed]}
            rows={data.days.map((day) => [day.label, day.requests, day.completed])}
          />
        </Panel>

        <Panel title={a.funnel.title} description={a.funnel.description} bodyClassName="flex flex-col">
          {web === null ? (
            <EmptyState title={a.funnel.notReady} />
          ) : web.visitors === 0 ? (
            <EmptyState title={a.funnel.empty}>{a.funnel.emptyDetail}</EmptyState>
          ) : (
            <>
              <FunnelBars steps={funnel} text={a.funnel} />
              <ChartTable
                summary={a.table.show}
                head={[a.funnel.step, a.funnel.visits]}
                rows={funnel.map((step) => [step.label, step.count])}
              />
            </>
          )}
        </Panel>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel title={a.arrival.title} description={a.arrival.description} bodyClassName="flex flex-col">
          {data.histogram.every((bin) => bin.count === 0) ? (
            <EmptyState title={a.arrival.empty} />
          ) : (
            <>
              <ArrivalHistogram bins={data.histogram} median={current.medianArrival} text={a.arrival} />
              <ChartTable
                summary={a.table.show}
                head={[a.arrival.minutes, a.arrival.jobs]}
                rows={data.histogram.map((bin) => [binLabel(bin.from), bin.count])}
              />
            </>
          )}
        </Panel>

        <div className="flex flex-col gap-4">
          <Panel title={a.situations.title} description={a.situations.description}>
            {data.bySituation.length === 0 ? (
              <EmptyState title={a.situations.empty} />
            ) : (
              <BreakdownBars items={data.bySituation.map((row) => ({ label: t.situations[row.value as Situation] ?? row.value, count: row.count }))} />
            )}
          </Panel>
          <Panel title={a.origin.title} description={a.origin.description}>
            {data.bySource.length === 0 ? (
              <EmptyState title={a.situations.empty} />
            ) : (
              <>
                <h3 className="px-4 pt-3 text-xs font-medium tracking-wide text-muted-foreground uppercase">{a.origin.bySource}</h3>
                <BreakdownBars items={data.bySource.map((row) => ({ label: sourceName(row.value), count: row.count }))} />
                <h3 className="px-4 text-xs font-medium tracking-wide text-muted-foreground uppercase">{a.origin.byLanguage}</h3>
                <BreakdownBars items={data.byLocale.map((row) => ({ label: languageName(row.value), count: row.count }))} />
              </>
            )}
          </Panel>
        </div>
      </div>

      <Panel title={a.heat.title} description={a.heat.description} className="mt-4" bodyClassName="flex flex-col">
        <DemandHeatmap grid={data.heatmap} weekdays={weekdays} text={a.heat} />
        <ChartTable
          summary={a.table.show}
          head={[a.heat.hour, ...weekdays]}
          rows={Array.from({ length: 24 }, (_, hour) => [`${String(hour).padStart(2, "0")}:00`, ...data.heatmap.map((day) => day[hour])])}
        />
      </Panel>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
        {role === "viewer" ? null : (
          <Panel title={a.drivers.title} description={a.drivers.description}>
            {data.drivers.length === 0 ? (
              <EmptyState title={a.drivers.empty} />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
                      <th scope="col" className="px-4 py-2.5 text-start font-medium">{a.drivers.driver}</th>
                      <th scope="col" className="px-4 py-2.5 text-end font-medium">{a.drivers.jobs}</th>
                      <th scope="col" className="px-4 py-2.5 text-end font-medium">{a.drivers.completed}</th>
                      <th scope="col" className="px-4 py-2.5 text-end font-medium">{a.drivers.median}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.drivers.map((driver) => (
                      <tr key={driver.name} className="border-b border-border last:border-0">
                        <th scope="row" className="px-4 py-2.5 text-start font-medium">{driver.name}</th>
                        <td className="px-4 py-2.5 text-end tabular-nums">{driver.jobs}</td>
                        <td className="px-4 py-2.5 text-end tabular-nums">{driver.completed}</td>
                        <td className="px-4 py-2.5 text-end tabular-nums">{median(driver.medianArrival)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        )}

        <Panel title={a.contacts.title} description={a.contacts.description}>
          {web === null || web.contacts.length === 0 ? (
            <EmptyState title={a.contacts.empty} />
          ) : (
            <BreakdownBars items={web.contacts.map((row) => ({ label: a.contacts[row.kind as "call" | "sms" | "whatsapp"] ?? row.kind, count: row.count })).sort((x, y) => y.count - x.count)} />
          )}
        </Panel>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Panel title={a.pages.title} description={a.pages.description}>
          {web === null || web.pages.length === 0 ? <EmptyState title={a.pages.empty} /> : <BreakdownBars items={web.pages.map((row) => ({ label: row.path, count: row.count }))} />}
        </Panel>
        <Panel title={a.sources.title} description={a.sources.description}>
          {web === null || web.sources.length === 0 ? (
            <EmptyState title={a.sources.empty} />
          ) : (
            <BreakdownBars items={web.sources.map((row) => ({ label: row.from === "direct" ? a.sources.direct : row.from, count: row.count }))} />
          )}
        </Panel>
        <Panel title={a.health.title} description={a.health.description}>
          {web === null || (web.vitals.length === 0 && web.errors.length === 0) ? (
            <EmptyState title={a.health.empty} />
          ) : (
            <>
              {web.vitals.length > 0 ? (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
                      <th scope="col" className="px-4 py-2.5 text-start font-medium">{a.health.metric}</th>
                      <th scope="col" className="px-4 py-2.5 text-end font-medium">{a.health.value}</th>
                      <th scope="col" className="px-4 py-2.5 text-end font-medium">{a.health.good}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {web.vitals.map((vital) => (
                      <tr key={vital.metric} className="border-b border-border last:border-0">
                        <th scope="row" className="px-4 py-2.5 text-start font-medium">{a.health.names[vital.metric as keyof typeof a.health.names] ?? vital.metric}</th>
                        <td className="px-4 py-2.5 text-end tabular-nums">
                          {vital.metric === "CLS" ? (vital.p75 / 1000).toFixed(2) : fill(a.health.ms, { n: Math.round(vital.p75) })}
                        </td>
                        <td className="px-4 py-2.5 text-end tabular-nums">{Math.round((vital.good / vital.total) * 100)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : null}
              <h3 className="px-4 pt-3 text-xs font-medium tracking-wide text-muted-foreground uppercase">{a.health.errorsTitle}</h3>
              {web.errors.length === 0 ? (
                <p className="px-4 py-3 text-sm text-muted-foreground">{a.health.noErrors}</p>
              ) : (
                <BreakdownBars items={web.errors.map((row) => ({ label: a.health.errorScreens[row.screen as keyof typeof a.health.errorScreens] ?? row.screen, count: row.count }))} />
              )}
            </>
          )}
        </Panel>
      </div>

      <p className="mt-6 text-xs text-muted-foreground">{a.footnote}</p>
    </>
  );
}

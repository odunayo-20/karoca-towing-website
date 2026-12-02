import { MapPin, Phone, Truck } from "lucide-react";
import { isLocale } from "@/lib/i18n/config";
import Link from "next/link";

import { AutoRefresh } from "@/components/admin/auto-refresh";
import { AdvanceButton } from "@/components/admin/console/advance-button";
import { BoardColumn, DraggableCard } from "@/components/admin/console/board-dnd";
import { ConsoleShell } from "@/components/admin/console/shell";
import { PageLoading } from "@/components/admin/page-loading";
import { currentTime, minutesBetween, statusTone } from "@/lib/admin/format";
import { fill } from "@/lib/admin/i18n/config";
import { getAdminI18n } from "@/lib/admin/i18n/server";
import { isLate, listJobs, listOrganisations } from "@/lib/admin/jobs";
import { type JobStatus } from "@/lib/admin/options";
import { canEditJobs, requireStaff } from "@/lib/auth/guard";
import { cn } from "@/lib/utils";

export const metadata = { title: "Dispatch board" };

const columns: JobStatus[] = ["new", "assigned", "en_route", "arrived"];

const accent = {
  amber: "bg-primary",
  blue: "bg-blue-600",
  green: "bg-green-600",
  red: "bg-destructive",
  grey: "bg-muted-foreground",
} as const;

export default function DispatchBoardPage() {
  return (
    <PageLoading layout="board">
      <DispatchBoard />
    </PageLoading>
  );
}

async function DispatchBoard() {
  const user = await requireStaff();
  const { t } = await getAdminI18n();
  const [fresh, active, organisations] = await Promise.all([
    listJobs({ scope: undefined, tab: "new", limit: 100 }),
    listJobs({ scope: undefined, tab: "active", limit: 100 }),
    listOrganisations(),
  ]);
  const now = currentTime();
  const jobs = [...fresh, ...active];
  const orgById = new Map(organisations.map((item) => [item.id, item]));
  const editable = canEditJobs(user);

  return (
    <ConsoleShell
      user={user}
      page="board"
      title={t.board.title}
      description={t.board.description}
      actions={<AutoRefresh />}
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {columns.map((status) => {
          const items = jobs
            .filter((job) => job.status === status)
            .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
          const action = t.common.statusAction[status];
          return (
            <BoardColumn key={status} status={status} labelledBy={`col-${status}`} className="flex flex-col gap-3 rounded-xl bg-muted/70 p-3">
              <h2 id={`col-${status}`} className="flex items-center gap-2 px-1 text-sm font-semibold">
                <span aria-hidden="true" className={cn("size-2 rounded-full", accent[statusTone[status]])} />
                {t.common.status[status]}
                <span className="ms-auto rounded-full bg-background px-2 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
                  {items.length}
                </span>
              </h2>
              {items.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border px-3 py-6 text-center text-sm text-muted-foreground">
                  {t.board.empty}
                </p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {items.map((job) => {
                    const org = job.organisationId ? orgById.get(job.organisationId) : undefined;
                    const late = isLate(job, org?.targetArrivalMinutes ?? null, now);
                    return (
                      <DraggableCard
                        key={job.id}
                        id={job.id}
                        status={job.status}
                        enabled={editable}
                        className={cn("flex flex-col gap-2 rounded-lg border bg-background p-3", late ? "border-destructive/50" : "border-border")}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Link href={`/admin/jobs?job=${job.id}`} className="font-semibold tabular-nums underline-offset-4 hover:underline">
                            #{job.reference}
                          </Link>
                          <span className={cn("text-xs tabular-nums", late ? "font-semibold text-destructive" : "text-muted-foreground")}>
                            {fill(late ? t.board.late : t.board.minutes, { minutes: minutesBetween(job.createdAt, now) })}
                          </span>
                        </div>
                        <p className="text-sm font-medium">
                          {t.vehicles[job.vehicleType]} · {t.situations[job.situation]}
                        </p>
                        <p className="flex items-start gap-1.5 text-sm text-muted-foreground">
                          <MapPin aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                          <span className="line-clamp-2">{job.pickupAddress}</span>
                        </p>
                        {job.driverName ? (
                          <p className="flex items-center gap-1.5 text-xs font-medium">
                            <Truck aria-hidden="true" className="size-3.5" />
                            {job.driverName}
                          </p>
                        ) : null}
                        <p className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                          <span className="truncate">{org?.name ?? job.customerName} · {isLocale(job.locale) ? job.locale.toUpperCase() : "?"}</span>
                          <a href={`tel:${job.customerPhone.replace(/[^+\d]/g, "")}`} className="inline-flex items-center gap-1 font-medium text-foreground">
                            <Phone aria-hidden="true" className="size-3" />
                            {t.board.call}
                          </a>
                        </p>
                        {editable && action ? <AdvanceButton jobId={job.id} label={action} /> : null}
                      </DraggableCard>
                    );
                  })}
                </ul>
              )}
            </BoardColumn>
          );
        })}
      </div>
    </ConsoleShell>
  );
}

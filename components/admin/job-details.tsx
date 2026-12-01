import { Mail, Phone } from "lucide-react";
import type { ReactNode } from "react";

import { Pill, StatusBadge } from "@/components/admin/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { formatDateTime, formatMoney, timeAgo } from "@/lib/admin/format";
import { fill } from "@/lib/admin/i18n/config";
import { getAdminI18n } from "@/lib/admin/i18n/server";
import type { Job, JobEventRow } from "@/lib/admin/jobs";
import { isLocale, localeNames } from "@/lib/i18n/config";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 py-2.5">
      <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{label}</dt>
      <dd className="text-sm break-words">{children}</dd>
    </div>
  );
}

const googleMaps = (lat: number, lng: number) => `https://www.google.com/maps?q=${lat},${lng}`;

/** Everything about one job: customer, places, price and the audit trail. */
export async function JobDetails({
  job,
  events,
  late,
  organisationName,
  now,
  children,
}: {
  job: Job;
  events: JobEventRow[];
  late: boolean;
  organisationName?: string | null;
  now: number;
  /** Controls shown between the details and the audit trail. */
  children?: ReactNode;
}) {
  const { t, locale } = await getAdminI18n();
  const d = t.jobs.details;
  return (
    <article aria-label={fill(d.jobAria, { reference: job.reference })} className="flex flex-col gap-4 rounded-2xl bg-background p-4 shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold tabular-nums">#{job.reference}</h2>
        <span className="flex flex-wrap gap-1.5">
          <StatusBadge status={job.status} late={late} />
          <Pill tone="grey">{t.common.source[job.source]}</Pill>
          {job.disputedAt ? <Pill tone="amber">{d.disputed}</Pill> : null}
        </span>
        <p className="w-full text-sm text-muted-foreground">
          {fill(d.requested, { when: formatDateTime(job.createdAt, locale), ago: timeAgo(job.createdAt, now, t.common.time) })}
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        <a
          href={`tel:${job.customerPhone.replace(/[^+\d]/g, "")}`}
          className={buttonVariants({ size: "touch" })}
        >
          <Phone aria-hidden="true" />
          {fill(d.call, { name: job.customerName })}
        </a>
        {job.customerEmail ? (
          <a href={`mailto:${job.customerEmail}`} className={buttonVariants({ variant: "outline", size: "touch" })}>
            <Mail aria-hidden="true" />
            {d.email}
          </a>
        ) : null}
      </div>

      <dl className="divide-y divide-border">
        <Row label={d.customer}>
          {job.customerName} · <span className="tabular-nums">{job.customerPhone}</span>
        </Row>
        <Row label={t.common.language}>{isLocale(job.locale) ? localeNames[job.locale] : d.languageUnknown}</Row>
        {organisationName ? <Row label={d.businessCustomer}>{organisationName}</Row> : null}
        {job.claimReference ? <Row label={d.policyOrClaim}>{job.claimReference}</Row> : null}
        {job.costCentre ? <Row label={d.costCentre}>{job.costCentre}</Row> : null}
        <Row label={d.vehicle}>
          {t.vehicles[job.vehicleType]} · {t.situations[job.situation]}
          {job.plate ? <span className="tabular-nums"> · {job.plate}</span> : null}
        </Row>
        <Row label={d.pickup}>
          {job.pickupAddress}
          {job.pickupNote ? <span className="block text-muted-foreground">{job.pickupNote}</span> : null}
          {job.pickupLat !== null && job.pickupLng !== null ? (
            <a
              href={googleMaps(job.pickupLat, job.pickupLng)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block font-medium text-foreground underline underline-offset-4"
            >
              {d.openInMaps}
            </a>
          ) : (
            <span className="block text-muted-foreground">{d.noMapPosition}</span>
          )}
        </Row>
        <Row label={d.destination}>
          {job.destinationAddress ?? d.destinationAsk}
        </Row>
        {job.scheduledFor ? <Row label={d.scheduledFor}>{formatDateTime(job.scheduledFor, locale)}</Row> : null}
        <Row label={d.payment}>
          {job.organisationId
            ? fill(d.paymentInvoiced, { business: organisationName ?? d.paymentInvoicedFallback })
            : job.paymentMethod === "cash"
              ? d.paymentCash
              : d.paymentCard}
        </Row>
        {job.notes ? <Row label={d.customerNotes}>{job.notes}</Row> : null}
        <Row label={d.agreedPrice}>{job.priceCents === null ? d.priceNotSet : formatMoney(job.priceCents, locale)}</Row>
        {job.driverName ? <Row label={d.driver}>{job.driverName}</Row> : null}
        {job.disputeReason ? <Row label={d.dispute}>{job.disputeReason}</Row> : null}
      </dl>

      {children}

      <section aria-label={d.history} className="flex flex-col gap-2">
        <h3 className="text-sm font-bold">{d.history}</h3>
        {events.length === 0 ? (
          <p className="text-sm text-muted-foreground">{d.historyEmpty}</p>
        ) : (
          <ol className="flex flex-col gap-2">
            {events.map((event) => (
              <li key={event.id} className="rounded-lg bg-muted px-3 py-2 text-sm">
                <span className="block">{event.detail}</span>
                <span className="text-xs text-muted-foreground">
                  {formatDateTime(event.createdAt, locale)} · {event.userName ?? d.system}
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </article>
  );
}

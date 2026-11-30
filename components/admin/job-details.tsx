import { Mail, Phone } from "lucide-react";
import type { ReactNode } from "react";

import { Pill, StatusBadge } from "@/components/admin/status-badge";
import { buttonVariants } from "@/components/ui/button";
import {
  formatDateTime,
  formatMoney,
  situationLabels,
  timeAgo,
  vehicleLabels,
} from "@/lib/admin/format";
import type { Job, JobEventRow } from "@/lib/admin/jobs";
import { sourceLabels } from "@/lib/admin/options";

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
export function JobDetails({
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
  return (
    <article aria-label={`Job ${job.reference}`} className="flex flex-col gap-4 rounded-2xl bg-background p-4 shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold tabular-nums">#{job.reference}</h2>
        <span className="flex flex-wrap gap-1.5">
          <StatusBadge status={job.status} late={late} />
          <Pill tone="grey">{sourceLabels[job.source]}</Pill>
          {job.disputedAt ? <Pill tone="amber">Disputed</Pill> : null}
        </span>
        <p className="w-full text-sm text-muted-foreground">
          Requested {formatDateTime(job.createdAt)} ({timeAgo(job.createdAt, now)})
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        <a
          href={`tel:${job.customerPhone.replace(/[^+\d]/g, "")}`}
          className={buttonVariants({ size: "touch" })}
        >
          <Phone aria-hidden="true" />
          Call {job.customerName}
        </a>
        {job.customerEmail ? (
          <a href={`mailto:${job.customerEmail}`} className={buttonVariants({ variant: "outline", size: "touch" })}>
            <Mail aria-hidden="true" />
            Email
          </a>
        ) : null}
      </div>

      <dl className="divide-y divide-border">
        <Row label="Customer">
          {job.customerName} · <span className="tabular-nums">{job.customerPhone}</span>
        </Row>
        {organisationName ? <Row label="Business customer">{organisationName}</Row> : null}
        {job.claimReference ? <Row label="Policy or claim">{job.claimReference}</Row> : null}
        {job.costCentre ? <Row label="Cost centre">{job.costCentre}</Row> : null}
        <Row label="Vehicle">
          {vehicleLabels[job.vehicleType]} · {situationLabels[job.situation]}
          {job.plate ? <span className="tabular-nums"> · {job.plate}</span> : null}
        </Row>
        <Row label="Pickup">
          {job.pickupAddress}
          {job.pickupNote ? <span className="block text-muted-foreground">{job.pickupNote}</span> : null}
          {job.pickupLat !== null && job.pickupLng !== null ? (
            <a
              href={googleMaps(job.pickupLat, job.pickupLng)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block font-medium text-foreground underline underline-offset-4"
            >
              Open in Google Maps
            </a>
          ) : (
            <span className="block text-muted-foreground">No map position: typed address only.</span>
          )}
        </Row>
        <Row label="Destination">
          {job.destinationAddress ?? "Customer asked where to take it"}
        </Row>
        {job.scheduledFor ? <Row label="Scheduled for">{formatDateTime(job.scheduledFor)}</Row> : null}
        <Row label="Payment">
          {job.organisationId
            ? `Invoiced to ${organisationName ?? "the business customer"} (the driver collects nothing)`
            : job.paymentMethod === "cash"
              ? "Cash to the driver"
              : "Card to the driver"}
        </Row>
        {job.notes ? <Row label="Customer notes">{job.notes}</Row> : null}
        <Row label="Agreed price">{job.priceCents === null ? "Not set yet" : formatMoney(job.priceCents)}</Row>
        {job.driverName ? <Row label="Driver">{job.driverName}</Row> : null}
        {job.disputeReason ? <Row label="Dispute">{job.disputeReason}</Row> : null}
      </dl>

      {children}

      <section aria-label="History" className="flex flex-col gap-2">
        <h3 className="text-sm font-bold">History</h3>
        {events.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing recorded yet.</p>
        ) : (
          <ol className="flex flex-col gap-2">
            {events.map((event) => (
              <li key={event.id} className="rounded-lg bg-muted px-3 py-2 text-sm">
                <span className="block">{event.detail}</span>
                <span className="text-xs text-muted-foreground">
                  {formatDateTime(event.createdAt)} · {event.userName ?? "System"}
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </article>
  );
}

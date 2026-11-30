import { Check, CircleX } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { CallButton } from "@/components/call-button";
import { StatusRefresh } from "@/components/request/status-refresh";
import { business } from "@/lib/business";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getPublicJob } from "@/lib/tow-request/public-status";
import { cn } from "@/lib/utils";

/** The steps of a job in order; "cancelled" replaces them all when it happens. */
const steps = ["new", "assigned", "en_route", "arrived", "completed"] as const;

export async function generateMetadata({ params }: PageProps<"/[lang]/request/[id]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { requestPage } = await getDictionary(lang);
  return {
    title: requestPage.tracking.title.replace("{reference}", ""),
    // Anyone with the link can open the page, so search engines must not list it.
    robots: { index: false, follow: false },
  };
}

export default function RequestStatusPage({ params }: PageProps<"/[lang]/request/[id]">) {
  return (
    <Suspense fallback={<StatusSkeleton />}>
      <RequestStatus params={params} />
    </Suspense>
  );
}

function StatusSkeleton() {
  return (
    <div role="status" className="mx-auto max-w-2xl px-4 py-12">
      <span className="sr-only">…</span>
      <div className="h-8 w-2/3 animate-pulse rounded-md bg-muted motion-reduce:animate-none" />
      <div className="mt-6 h-40 animate-pulse rounded-2xl bg-muted motion-reduce:animate-none" />
    </div>
  );
}

async function RequestStatus({ params }: Pick<PageProps<"/[lang]/request/[id]">, "params">) {
  const { lang, id } = await params;
  if (!isLocale(lang)) notFound();
  const job = await getPublicJob(id);
  if (!job) notFound();
  const dictionary = await getDictionary(lang);
  const { requestPage } = dictionary;
  const { tracking } = requestPage;
  const status = tracking.statuses[job.status];
  const cancelled = job.status === "cancelled";
  const finished = cancelled || job.status === "completed";
  const current = steps.indexOf(job.status as (typeof steps)[number]);
  const money = new Intl.NumberFormat(lang satisfies Locale, { style: "currency", currency: "EUR" });
  const when = new Intl.DateTimeFormat(lang, { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Zagreb" });

  return (
    <>
      <section className="bg-ink text-ink-foreground">
        <div className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-8 sm:px-6 sm:py-10">
          <h1 className="text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
            {tracking.title.replace("{reference}", String(job.reference))}
          </h1>
          <p className="text-ink-muted">{business.name}</p>
        </div>
        <div className="hazard-stripe h-2" aria-hidden="true" />
      </section>

      <section className="bg-muted">
        <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-12">
          <div
            role="status"
            aria-live="polite"
            className={cn(
              "flex items-start gap-4 rounded-2xl border p-5",
              cancelled ? "border-destructive/30 bg-destructive/5" : "border-border bg-background",
            )}
          >
            {cancelled ? (
              <CircleX aria-hidden="true" className="size-8 shrink-0 text-destructive" />
            ) : (
              <Check aria-hidden="true" className="size-8 shrink-0 rounded-full bg-primary p-1.5 text-ink" />
            )}
            <div className="flex flex-col gap-1">
              <h2 className="text-2xl font-bold tracking-tight">{status.title}</h2>
              <p className="text-muted-foreground">{status.text}</p>
            </div>
          </div>

          {cancelled ? null : (
            <ol className="flex flex-col gap-0 rounded-2xl border border-border bg-background p-5">
              {steps.map((step, index) => {
                const done = index < current || job.status === "completed";
                const isCurrent = index === current && job.status !== "completed";
                return (
                  <li
                    key={step}
                    aria-current={isCurrent ? "step" : undefined}
                    className="relative flex items-center gap-4 py-2.5"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold",
                        done && "border-ink bg-ink text-ink-foreground",
                        isCurrent && "border-ink bg-primary text-ink",
                        !done && !isCurrent && "border-border text-muted-foreground",
                      )}
                    >
                      {done ? <Check className="size-4" /> : index + 1}
                    </span>
                    <span className={cn(isCurrent ? "font-bold" : done ? "font-medium" : "text-muted-foreground")}>
                      {tracking.statuses[step].title}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}

          <dl className="grid gap-4 rounded-2xl border border-border bg-background p-5 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-semibold text-muted-foreground">{tracking.labels.pickup}</dt>
              <dd>{job.pickupAddress}</dd>
            </div>
            <div>
              <dt className="text-sm font-semibold text-muted-foreground">{tracking.labels.vehicle}</dt>
              <dd>
                {requestPage.details.vehicles[job.vehicleType]} · {requestPage.details.situations[job.situation]}
              </dd>
            </div>
            {job.driverName ? (
              <div>
                <dt className="text-sm font-semibold text-muted-foreground">{tracking.labels.driver}</dt>
                <dd>{job.driverName}</dd>
              </div>
            ) : null}
            {job.priceCents !== null ? (
              <div>
                <dt className="text-sm font-semibold text-muted-foreground">{tracking.labels.price}</dt>
                <dd className="tabular-nums">{money.format(job.priceCents / 100)}</dd>
              </div>
            ) : null}
            <div>
              <dt className="text-sm font-semibold text-muted-foreground">{tracking.labels.requested}</dt>
              <dd>{when.format(job.createdAt)}</dd>
            </div>
          </dl>

          <div className="flex flex-col items-start gap-3">
            <p className="font-medium">{tracking.callPrompt}</p>
            <CallButton prominent variant="ink" size="xl" className="w-full sm:w-auto">
              {dictionary.hero.callCta}
              <span className="font-bold">{business.phone.display}</span>
            </CallButton>
            <StatusRefresh active={!finished} label={tracking.autoUpdate} />
          </div>
        </div>
      </section>
    </>
  );
}

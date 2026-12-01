"use client";

import { ArrowRight, LoaderCircle, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import {
  addJobNote,
  advanceJob,
  cancelJob,
  deleteJob,
  saveJobDetails,
} from "@/app/(staff)/admin/actions";
import { fieldAria, FormError, FormField } from "@/components/forms/form-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ActionResult } from "@/lib/admin/action-result";
import { fill } from "@/lib/admin/i18n/config";
import { useAdminT } from "@/lib/admin/i18n/provider";
import type { JobStatus } from "@/lib/admin/options";

const inputClass = "h-11 bg-background px-3 text-base md:text-base";

interface JobControlsProps {
  jobId: string;
  status: JobStatus;
  priceText: string;
  hasPrice: boolean;
  priceLocked: boolean;
  /** Drivers who can be assigned. */
  drivers: { id: string; name: string }[];
  /** The assigned driver, or null. */
  driverId: string | null;
  /** A name typed before drivers existed, with no driver record behind it. */
  driverName: string;
  /** An administrator may delete a new or cancelled job that is not on an invoice. */
  canDelete?: boolean;
}

/** What the dispatcher can do with the chosen job: move it on, price it, assign a driver, cancel. */
export function JobControls({ jobId, status, priceText, hasPrice, priceLocked, drivers, driverId, driverName, canDelete = false }: JobControlsProps) {
  const router = useRouter();
  const t = useAdminT();
  const c = t.jobs.controls;
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [price, setPrice] = useState(priceText);
  // "keep" leaves a name that was typed before drivers were records.
  const typedOnly = driverId === null && driverName !== "";
  const [driver, setDriver] = useState(driverId ?? (typedOnly ? "keep" : ""));
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [cancelReason, setCancelReason] = useState("");

  const run = (action: () => Promise<ActionResult>, onDone?: () => void) => {
    setError(null);
    startTransition(async () => {
      const result = await action();
      if (result.ok) onDone?.();
      else setError(result.error);
      router.refresh();
    });
  };

  const finished = status === "completed" || status === "cancelled";
  const next = t.common.statusAction[status];
  const priceChanged = price.trim() !== priceText;

  return (
    <div className="flex flex-col gap-4">
      {error ? <FormError>{error}</FormError> : null}

      {next ? (
        <Button size="xl" disabled={pending} onClick={() => run(() => advanceJob(jobId))}>
          {pending ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : null}
          {next}
          <ArrowRight aria-hidden="true" />
        </Button>
      ) : null}

      {!finished ? (
        <form
          className="flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            run(() => saveJobDetails({ id: jobId, price, driverId: driver, reason }), () => setReason(""));
          }}
        >
          <div className="grid grid-cols-2 gap-3">
            <FormField id={`price-${jobId}`} label={c.price} hint={priceLocked ? c.priceLocked : undefined}>
              <Input
                {...fieldAria(`price-${jobId}`, false, priceLocked)}
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                inputMode="decimal"
                disabled={priceLocked}
                className={inputClass}
              />
            </FormField>
            <FormField id={`driver-${jobId}`} label={c.driver}>
              <select
                {...fieldAria(`driver-${jobId}`, false)}
                value={driver}
                onChange={(event) => setDriver(event.target.value)}
                className="h-11 w-full rounded-lg border border-input bg-background px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="">{c.noDriver}</option>
                {typedOnly ? <option value="keep">{fill(c.typedName, { name: driverName })}</option> : null}
                {drivers.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </FormField>
          </div>
          {hasPrice && priceChanged ? (
            <FormField id={`reason-${jobId}`} label={c.priceReason} hint={c.priceReasonHint}>
              <Input
                {...fieldAria(`reason-${jobId}`, false, true)}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                maxLength={300}
                className={inputClass}
              />
            </FormField>
          ) : null}
          <Button type="submit" variant="outline" size="touch" disabled={pending}>
            {c.savePriceAndDriver}
          </Button>
        </form>
      ) : null}

      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          run(() => addJobNote(jobId, note), () => setNote(""));
        }}
      >
        <label htmlFor={`note-${jobId}`} className="sr-only">
          {c.addNote}
        </label>
        <Input
          id={`note-${jobId}`}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder={c.addNote}
          maxLength={500}
          className={inputClass}
        />
        <Button type="submit" variant="outline" size="touch" disabled={pending || note.trim() === ""}>
          {c.add}
        </Button>
      </form>

      {!finished ? (
        confirmingCancel ? (
          <div className="flex flex-col gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-3">
            <FormField id={`cancel-${jobId}`} label={c.cancelReason}>
              <Input
                {...fieldAria(`cancel-${jobId}`, false)}
                value={cancelReason}
                onChange={(event) => setCancelReason(event.target.value)}
                maxLength={300}
                className={inputClass}
              />
            </FormField>
            <div className="flex gap-2">
              <Button
                variant="destructive"
                size="touch"
                disabled={pending}
                onClick={() => run(() => cancelJob(jobId, cancelReason), () => setConfirmingCancel(false))}
              >
                {c.cancelThis}
              </Button>
              <Button variant="ghost" size="touch" onClick={() => setConfirmingCancel(false)}>
                {c.keepIt}
              </Button>
            </div>
          </div>
        ) : (
          <Button variant="destructive" size="touch" onClick={() => setConfirmingCancel(true)}>
            <X aria-hidden="true" />
            {c.cancelJob}
          </Button>
        )
      ) : null}

      {canDelete && (status === "new" || status === "cancelled") ? (
        confirmingDelete ? (
          <div className="flex flex-col gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-3">
            <p className="text-sm font-medium">
              {c.deleteConfirm}
            </p>
            <div className="flex gap-2">
              <Button
                variant="destructive"
                size="touch"
                disabled={pending}
                onClick={() => run(() => deleteJob(jobId), () => router.replace("/admin/jobs"))}
              >
                {c.deleteJob}
              </Button>
              <Button variant="ghost" size="touch" onClick={() => setConfirmingDelete(false)}>
                {c.keepIt}
              </Button>
            </div>
          </div>
        ) : (
          <Button variant="ghost" size="touch" className="text-destructive" onClick={() => setConfirmingDelete(true)}>
            {c.deleteAsk}
          </Button>
        )
      ) : null}
    </div>
  );
}

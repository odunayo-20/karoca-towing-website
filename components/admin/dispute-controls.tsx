"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { disputeJob, resolveDispute } from "@/app/(staff)/business/actions";
import { fieldAria, FormError, FormField, inputClass } from "@/components/forms/form-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** A business administrator disputes an invoiced job; staff settle the dispute. */
export function DisputeControls({ jobId, mode }: { jobId: string; mode: "dispute" | "resolve" }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  const run = (action: () => ReturnType<typeof disputeJob>) => {
    setError(null);
    startTransition(async () => {
      const result = await action();
      if (!result.ok) setError(result.error);
      router.refresh();
    });
  };

  if (mode === "resolve") {
    return (
      <div className="flex flex-col gap-2">
        {error ? <FormError>{error}</FormError> : null}
        <Button variant="outline" size="touch" disabled={pending} onClick={() => run(() => resolveDispute(jobId))}>
          Mark dispute settled
        </Button>
      </div>
    );
  }

  return (
    <form
      className="flex flex-col gap-3 rounded-xl border border-border p-3"
      onSubmit={(event) => {
        event.preventDefault();
        run(() => disputeJob(jobId, reason));
      }}
    >
      <FormField
        id={`dispute-${jobId}`}
        label="Dispute this job"
        hint="The job is taken off the amount due until we have reviewed it."
      >
        <Input
          {...fieldAria(`dispute-${jobId}`, false, true)}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          maxLength={500}
          className={inputClass}
        />
      </FormField>
      {error ? <FormError>{error}</FormError> : null}
      <Button type="submit" variant="outline" size="touch" disabled={pending}>
        Dispute this job
      </Button>
    </form>
  );
}

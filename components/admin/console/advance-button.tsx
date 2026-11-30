"use client";

import { ArrowRight, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { advanceJob } from "@/app/(staff)/admin/actions";
import { Button } from "@/components/ui/button";

/** Moves a job to its next step straight from the board. */
export function AdvanceButton({ jobId, label }: { jobId: string; label: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-1">
      <Button
        variant="outline"
        size="touch"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            setError(null);
            const result = await advanceJob(jobId);
            if (!result.ok) setError(result.error);
            router.refresh();
          })
        }
      >
        {pending ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : null}
        {label}
        <ArrowRight aria-hidden="true" />
      </Button>
      {error ? (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

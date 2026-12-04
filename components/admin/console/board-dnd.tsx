"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type DragEvent, type ReactNode } from "react";

import { moveJob } from "@/app/(staff)/admin/actions";
import { useAdminT } from "@/lib/admin/i18n/provider";
import { jobStatuses, type JobStatus } from "@/lib/admin/options";
import { cn } from "@/lib/utils";

const MIME = "application/x-karoca-job";

/** A job card that can be dragged to a later column. The card's own button does the same by keyboard or touch. */
export function DraggableCard({
  id,
  status,
  enabled = true,
  className,
  children,
}: {
  id: string;
  status: JobStatus;
  /** False for people who may look but not change jobs. */
  enabled?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <li
      draggable={enabled}
      onDragStart={(event: DragEvent) => {
        event.dataTransfer.setData(MIME, JSON.stringify({ id, status }));
        event.dataTransfer.effectAllowed = "move";
      }}
      className={cn(enabled && "cursor-grab active:cursor-grabbing", className)}
    >
      {children}
    </li>
  );
}

/** A board column that accepts dropped cards and moves the job forward to it. */
export function BoardColumn({
  status,
  labelledBy,
  className,
  children,
}: {
  status: JobStatus;
  labelledBy: string;
  className?: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const t = useAdminT();
  const [over, setOver] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const drop = (event: DragEvent) => {
    event.preventDefault();
    setOver(false);
    const raw = event.dataTransfer.getData(MIME);
    if (!raw) return;
    const { id, status: from } = JSON.parse(raw) as { id: string; status: JobStatus };
    if (from === status) return;
    if (jobStatuses.indexOf(status) < jobStatuses.indexOf(from)) {
      setMessage(t.board.onlyForward);
      return;
    }
    setMessage(null);
    startTransition(async () => {
      const result = await moveJob(id, status);
      if (!result.ok) setMessage(result.error);
      router.refresh();
    });
  };

  return (
    <section
      aria-labelledby={labelledBy}
      aria-busy={pending}
      onDragOver={(event) => {
        if (event.dataTransfer.types.includes(MIME)) {
          event.preventDefault();
          setOver(true);
        }
      }}
      onDragLeave={() => setOver(false)}
      onDrop={drop}
      className={cn(className, over && "ring-2 ring-ink ring-offset-2", pending && "opacity-70")}
    >
      {children}
      {message ? (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
          {message}
        </p>
      ) : null}
    </section>
  );
}

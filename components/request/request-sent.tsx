"use client";

import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";

import { CallButton } from "@/components/call-button";
import { Button, buttonVariants } from "@/components/ui/button";
import { business } from "@/lib/business";
import type { Dictionary } from "@/lib/i18n/dictionary";

interface RequestSentProps {
  labels: Dictionary["requestPage"]["success"];
  callLabel: string;
  reference: number;
  /** The customer's status page; null when there is no real request to follow. */
  trackHref: string | null;
  phone: string;
  onNewRequest: () => void;
}

/** Confirmation that replaces the flow; takes focus so screen readers announce it. */
export function RequestSent({ labels, callLabel, reference, trackHref, phone, onNewRequest }: RequestSentProps) {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus();
  }, []);

  return (
    <div className="flex flex-col items-start gap-4 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-300">
      <CircleCheck aria-hidden="true" className="size-12 text-primary" />
      <h2 ref={heading} tabIndex={-1} className="text-3xl font-bold tracking-tight outline-none">
        {labels.title}
      </h2>
      <p className="text-lg">
        {labels.text.replace("{reference}", String(reference)).replace("{phone}", phone)}
      </p>
      <p className="text-muted-foreground">{labels.urgent}</p>
      <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <CallButton variant="ink" size="xl" className="w-full sm:w-auto">
          {callLabel}
          <span className="font-bold">{business.phone.display}</span>
        </CallButton>
        {trackHref ? (
          <Link href={trackHref} className={buttonVariants({ variant: "outline", size: "xl", className: "w-full sm:w-auto" })}>
            {labels.track}
          </Link>
        ) : null}
        <Button variant="outline" size="xl" onClick={onNewRequest} className="w-full sm:w-auto">
          {labels.newRequest}
        </Button>
      </div>
    </div>
  );
}

import type { ReactNode } from "react";

import { CallButton } from "@/components/call-button";
import { business } from "@/lib/business";

interface StatusScreenProps {
  title: string;
  text: string;
  callLabel: string;
  /** Secondary actions next to the call button (home link, retry). */
  children: ReactNode;
}

/** Shared body of the not-found and error screens: the call action stays first. */
export function StatusScreen({ title, text, callLabel, children }: StatusScreenProps) {
  return (
    <section className="bg-ink text-ink-foreground">
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-16 sm:px-6 lg:py-24">
        <h1 className="text-4xl leading-[1.05] font-bold tracking-tight sm:text-5xl">
          {title}
        </h1>
        <p className="max-w-xl text-lg leading-relaxed text-ink-muted">{text}</p>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <CallButton prominent size="xl" className="w-full sm:w-auto">
            {callLabel}
            <span className="font-bold">{business.phone.display}</span>
          </CallButton>
          {children}
        </div>
      </div>
      <div className="hazard-stripe h-2" aria-hidden="true" />
    </section>
  );
}

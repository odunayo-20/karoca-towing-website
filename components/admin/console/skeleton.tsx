"use client";

import Image from "next/image";

import { Skeleton } from "@/components/ui/skeleton";
import { useAdminT } from "@/lib/admin/i18n/provider";
import { business } from "@/lib/business";
import { cn } from "@/lib/utils";

export type SkeletonLayout = "overview" | "table" | "board" | "form";

const block = "motion-reduce:animate-none";

function Bar({ className }: { className?: string }) {
  return <Skeleton className={cn(block, "bg-foreground/10", className)} />;
}

function StatCards() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="flex flex-col gap-3 rounded-xl border border-border bg-background p-4">
          <Bar className="h-3 w-24" />
          <Bar className="h-7 w-20" />
          <Bar className="h-3 w-36" />
        </div>
      ))}
    </div>
  );
}

function TablePanel({ rows = 7 }: { rows?: number }) {
  return (
    <div className="rounded-xl border border-border bg-background">
      <div className="border-b border-border bg-muted/50 px-4 py-3">
        <Bar className="h-3 w-2/3" />
      </div>
      <div className="divide-y divide-border">
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className="flex items-center gap-4 px-4 py-3.5">
            <div className="flex flex-1 flex-col gap-2">
              <Bar className="h-3.5 w-24" />
              <Bar className="h-3 w-40" />
            </div>
            <Bar className="hidden h-3.5 w-28 sm:block" />
            <Bar className="h-3.5 w-16" />
          </div>
        ))}
      </div>
    </div>
  );
}

function Content({ layout }: { layout: SkeletonLayout }) {
  if (layout === "overview") {
    return (
      <div className="flex flex-col gap-4">
        <StatCards />
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <div className="rounded-xl border border-border bg-background p-4 xl:col-span-2">
            <Bar className="mb-4 h-4 w-32" />
            <Bar className="h-44 w-full" />
          </div>
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-background p-4">
            <Bar className="h-4 w-36" />
            <Bar className="h-12 w-full" />
            <Bar className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }
  if (layout === "board") {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, column) => (
          <div key={column} className="flex flex-col gap-3 rounded-xl bg-muted/70 p-3">
            <Bar className="h-4 w-28 bg-background" />
            {Array.from({ length: column === 3 ? 1 : 2 }, (_, card) => (
              <div key={card} className="flex flex-col gap-2.5 rounded-lg border border-border bg-background p-3">
                <Bar className="h-4 w-16" />
                <Bar className="h-3.5 w-3/4" />
                <Bar className="h-3 w-full" />
                <Bar className="mt-1 h-10 w-full" />
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }
  if (layout === "form") {
    return (
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_26rem]">
        <div className="flex flex-col gap-4">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="flex flex-col gap-4 rounded-xl border border-border bg-background p-4">
              <Bar className="h-3 w-28" />
              <Bar className="h-11 w-full" />
              <Bar className="h-11 w-full" />
            </div>
          ))}
        </div>
        <Bar className="h-64 w-full" />
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-xl border border-border bg-background p-3">
        <Bar className="h-10 w-full" />
      </div>
      <TablePanel />
    </div>
  );
}

/**
 * Shown while a console page loads, including after a refresh. It draws the
 * real frame (sidebar and top bar) at once, so only the content area fills in.
 */
export function ConsoleSkeleton({ layout = "table" }: { layout?: SkeletonLayout }) {
  const t = useAdminT();
  return (
    <div role="status" aria-live="polite" className="min-h-screen">
      <span className="sr-only">{t.shell.loading}</span>
      <aside aria-hidden="true" className="fixed inset-y-0 start-0 z-40 hidden w-60 bg-ink p-4 lg:block">
        <div className="flex h-full flex-col gap-6">
          <Image src="/karoca-logo.png" alt="" width={1200} height={600} sizes="132px" className="h-9 w-auto self-start px-1" priority />
          <div className="flex flex-col gap-2">
            {Array.from({ length: 7 }, (_, index) => (
              <Skeleton key={index} className={cn(block, "h-9 w-full bg-ink-foreground/10")} />
            ))}
          </div>
        </div>
      </aside>

      <header
        aria-hidden="true"
        className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background px-4 lg:ps-64"
      >
        <span className="text-sm font-semibold lg:hidden">{business.name}</span>
        <Skeleton className={cn(block, "ms-auto hidden h-9 w-full max-w-sm sm:block")} />
      </header>

      <main aria-hidden="true" className="px-4 py-6 sm:px-6 lg:ps-66">
        <div className="mx-auto w-full max-w-[96rem]">
          <div className="mb-6 flex flex-col gap-2">
            <Bar className="h-7 w-48" />
            <Bar className="h-4 w-72 max-w-full" />
          </div>
          <Content layout={layout} />
        </div>
      </main>
    </div>
  );
}

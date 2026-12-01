"use client";

import { LoaderCircle } from "lucide-react";
import { Suspense, type ReactNode } from "react";

import { ConsoleSkeleton, type SkeletonLayout } from "@/components/admin/console/skeleton";
import { useAdminT } from "@/lib/admin/i18n/provider";

/** A centred spinner, for pages that have no console frame (sign-in, business area). */
function PlainLoading() {
  const t = useAdminT();
  return (
    <div role="status" aria-live="polite" className="flex min-h-screen items-center justify-center gap-3 text-muted-foreground">
      <LoaderCircle aria-hidden="true" className="size-5 motion-safe:animate-spin" />
      {t.shell.loading}
    </div>
  );
}

/**
 * Pages read the signed-in user, so their content streams in behind this
 * boundary. With a `layout`, the fallback is the console frame with placeholder
 * content shaped like the page; without one it is a plain spinner.
 */
export function PageLoading({ children, layout }: { children: ReactNode; layout?: SkeletonLayout }) {
  return (
    <Suspense fallback={layout ? <ConsoleSkeleton layout={layout} /> : <PlainLoading />}>{children}</Suspense>
  );
}

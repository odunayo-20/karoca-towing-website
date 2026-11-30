import { LoaderCircle } from "lucide-react";
import { Suspense, type ReactNode } from "react";

import { ConsoleSkeleton, type SkeletonLayout } from "@/components/admin/console/skeleton";

/** A centred spinner, for pages that have no console frame (sign-in, business area). */
function PlainLoading() {
  return (
    <div role="status" aria-live="polite" className="flex min-h-screen items-center justify-center gap-3 text-muted-foreground">
      <LoaderCircle aria-hidden="true" className="size-5 motion-safe:animate-spin" />
      Loading…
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

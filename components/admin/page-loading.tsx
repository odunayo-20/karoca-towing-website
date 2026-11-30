import { Suspense, type ReactNode } from "react";

/** Pages read the signed-in user, so their content streams in behind this boundary. */
export function PageLoading({ children }: { children: ReactNode }) {
  return <Suspense fallback={<p className="p-6 text-muted-foreground">Loading…</p>}>{children}</Suspense>;
}

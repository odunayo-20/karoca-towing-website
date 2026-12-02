import "server-only";

import { sql } from "drizzle-orm";

import type { AnalyticsBody } from "@/lib/analytics-events";
import { getDb } from "@/lib/db/client";
import { analyticsEvents } from "@/lib/db/schema";

/** How long events are kept. Written in the privacy notice and in docs/DEPLOYMENT.md. */
export const RETENTION_DAYS = 180;

/** Stores one event. Returns false when there is no database or the write failed. */
export async function storeEvent(event: AnalyticsBody): Promise<boolean> {
  const db = getDb();
  if (!db) return false;
  try {
    await db.insert(analyticsEvents).values({
      name: event.name,
      sessionId: event.sessionId,
      path: event.path,
      locale: event.locale ?? null,
      props: event.props ?? null,
    });

    // Now and then, delete what is past the retention period.
    if (Math.random() < 0.01) {
      await db.delete(analyticsEvents).where(sql`${analyticsEvents.createdAt} < now() - (${RETENTION_DAYS}::int * interval '1 day')`);
    }
    return true;
  } catch (cause) {
    console.error("Storing an analytics event failed:", cause);
    return false;
  }
}

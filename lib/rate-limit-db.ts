import "server-only";

import { createHash } from "node:crypto";

import { sql } from "drizzle-orm";

import { getDb } from "@/lib/db/client";
import { isRateLimited } from "@/lib/rate-limit";

/**
 * Like `isRateLimited`, but the counters live in the database, so they survive
 * restarts and are shared by every server instance. The key is hashed before it
 * is stored, so no address or email is kept. Falls back to the in-memory limiter
 * when the database cannot be reached.
 */
export async function isRateLimitedDb(
  key: string,
  options: { limit: number; windowMs: number },
): Promise<boolean> {
  const db = getDb();
  if (!db) return isRateLimited(key, options);

  const hashed = createHash("sha256").update(key).digest("hex");
  try {
    const result = await db.execute(sql`
      insert into rate_limits (key, count, reset_at)
      values (${hashed}, 1, now() + (${options.windowMs}::int * interval '1 millisecond'))
      on conflict (key) do update set
        count = case when rate_limits.reset_at <= now() then 1 else rate_limits.count + 1 end,
        reset_at = case when rate_limits.reset_at <= now()
          then now() + (${options.windowMs}::int * interval '1 millisecond')
          else rate_limits.reset_at end
      returning count`);
    const count = Number((result.rows[0] as { count: number | string } | undefined)?.count ?? 1);

    // Now and then, forget counters that expired long ago.
    if (Math.random() < 0.02) {
      await db.execute(sql`delete from rate_limits where reset_at < now() - interval '1 day'`);
    }
    return count > options.limit;
  } catch (cause) {
    console.error("The database rate limit failed, using memory:", cause);
    return isRateLimited(key, options);
  }
}

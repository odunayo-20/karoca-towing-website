/**
 * Fixed-window rate limiter kept in server memory.
 *
 * LIMITATION: state is per server instance and is lost on restart, so on a
 * serverless host it only slows abuse down. Move to a shared store (for example
 * Upstash Redis or a database table) if the form attracts real spam.
 */
const windows = new Map<string, { count: number; resetAt: number }>();

export function isRateLimited(
  key: string,
  { limit, windowMs }: { limit: number; windowMs: number },
): boolean {
  const now = Date.now();
  const current = windows.get(key);

  if (!current || current.resetAt <= now) {
    windows.set(key, { count: 1, resetAt: now + windowMs });
    pruneExpired(now);
    return false;
  }

  current.count += 1;
  return current.count > limit;
}

/** Keeps the map from growing without bound. */
function pruneExpired(now: number) {
  if (windows.size < 1000) return;
  for (const [key, value] of windows) {
    if (value.resetAt <= now) windows.delete(key);
  }
}

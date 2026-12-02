import { NextResponse, type NextRequest } from "next/server";

import { analyticsBody } from "@/lib/analytics-events";
import { storeEvent } from "@/lib/analytics-store";
import { clientIp } from "@/lib/forms/spam-guard";
import { isRateLimited } from "@/lib/rate-limit";

/** A visit sends a handful of events; this is far above that and far below a flood. */
const RATE_LIMIT = { limit: 120, windowMs: 60 * 1000 };

/** Crawlers and automated browsers are not customers, so they are not counted. */
const robots = /bot|crawl|spider|slurp|headless|lighthouse|preview|monitor|uptime|curl|wget|python|node-fetch/i;

const empty = (status: number) => new NextResponse(null, { status });

/** POST one event from the public site. Answers 204 for anything that is deliberately not stored. */
export async function POST(request: NextRequest) {
  // Only our own pages may report: a page on another site cannot fill the table.
  const origin = request.headers.get("origin");
  if (origin && URL.parse(origin)?.host !== request.headers.get("host")) return empty(403);

  if (robots.test(request.headers.get("user-agent") ?? "")) return empty(204);
  if (isRateLimited(`events:${await clientIp()}`, RATE_LIMIT)) return empty(429);

  const body = analyticsBody.safeParse(await request.json().catch(() => null));
  if (!body.success) return empty(400);

  await storeEvent(body.data);
  return empty(204);
}

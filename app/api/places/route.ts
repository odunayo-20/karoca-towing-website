import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { clientIp } from "@/lib/forms/spam-guard";
import type { Place } from "@/lib/maps/config";
import { placeAt, searchPlaces } from "@/lib/maps/places";
import { isRateLimited } from "@/lib/rate-limit";

/** Typing fires a search every few hundred milliseconds, so this is per minute. */
const RATE_LIMIT = { limit: 60, windowMs: 60 * 1000 };

const locale = z.string().regex(/^[a-z]{2}$/).catch("en");

const query = z.union([
  z.object({ q: z.string().trim().min(3).max(200), locale }),
  z.object({
    lat: z.coerce.number().min(-90).max(90),
    lng: z.coerce.number().min(-180).max(180),
    locale,
  }),
]);

export type PlacesResponse = { places: Place[] } | { error: "invalid" | "rateLimited" | "unavailable" };

/** GET ?q=text (address search) or ?lat=..&lng=.. (address at a map position). */
export async function GET(request: NextRequest) {
  const parsed = query.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!parsed.success) return json({ error: "invalid" }, 400);

  if (isRateLimited(`places:${await clientIp()}`, RATE_LIMIT)) {
    return json({ error: "rateLimited" }, 429);
  }

  try {
    const params = parsed.data;
    if ("q" in params) return json({ places: await searchPlaces(params.q, params.locale) });
    const place = await placeAt({ lat: params.lat, lng: params.lng }, params.locale);
    return json({ places: place ? [place] : [] });
  } catch (cause) {
    console.error("Address lookup failed:", cause);
    return json({ error: "unavailable" }, 503);
  }
}

function json(body: PlacesResponse, status = 200) {
  return NextResponse.json(body, { status });
}

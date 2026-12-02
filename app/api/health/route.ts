import { sql } from "drizzle-orm";
import { NextResponse } from "next/server";

import { getDb } from "@/lib/db/client";

/**
 * For an uptime monitor: 200 when the site can reach its database, 503 when it cannot.
 * It returns no details, so it is safe to leave public.
 */
export async function GET() {
  const db = getDb();
  try {
    if (!db) throw new Error("No database configured");
    await db.execute(sql`select 1`);
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (cause) {
    console.error("Health check failed:", cause);
    return NextResponse.json({ ok: false }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}

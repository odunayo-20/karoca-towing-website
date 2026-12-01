import "server-only";

import { asc, eq, sql } from "drizzle-orm";

import { getDb } from "@/lib/db/client";
import { drivers } from "@/lib/db/schema";

export interface DriverRow {
  id: string;
  name: string;
  phone: string | null;
  active: boolean;
  createdAt: Date;
  /** Jobs assigned and not yet finished. */
  openJobs: number;
  /** Jobs completed in the last 30 days. */
  doneJobs30d: number;
}

/** Drivers with what is on their plate, active ones first. */
export async function driverRows(): Promise<DriverRow[]> {
  const db = getDb();
  if (!db) return [];
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  return db
    .select({
      id: drivers.id,
      name: drivers.name,
      phone: drivers.phone,
      active: drivers.active,
      createdAt: drivers.createdAt,
      openJobs: sql<number>`(select count(*)::int from tow_requests j where j.driver_id = drivers.id and j.status in ('assigned','en_route','arrived'))`,
      doneJobs30d: sql<number>`(select count(*)::int from tow_requests j where j.driver_id = drivers.id and j.status = 'completed' and j.completed_at >= ${since}::timestamptz)`,
    })
    .from(drivers)
    .orderBy(sql`${drivers.active} desc`, asc(drivers.name));
}

/** Drivers who can be assigned to a job. */
export async function activeDrivers() {
  const db = getDb();
  if (!db) return [];
  return db.select({ id: drivers.id, name: drivers.name }).from(drivers).where(eq(drivers.active, true)).orderBy(asc(drivers.name));
}

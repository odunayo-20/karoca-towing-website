import "server-only";

import { eq } from "drizzle-orm";

import type { JobStatus } from "@/lib/admin/options";
import { getDb } from "@/lib/db/client";
import { towRequests } from "@/lib/db/schema";

import type { Situation, VehicleType } from "./options";

/** What the customer's status page may show: nothing that identifies a person except the pickup address. */
export interface PublicJob {
  reference: number;
  status: JobStatus;
  pickupAddress: string;
  vehicleType: VehicleType;
  situation: Situation;
  driverName: string | null;
  priceCents: number | null;
  createdAt: Date;
}

/** The job behind a status link. The id is a random UUID, so it is the secret. */
export async function getPublicJob(id: string): Promise<PublicJob | null> {
  const db = getDb();
  if (!db || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return null;
  const [job] = await db
    .select({
      reference: towRequests.reference,
      status: towRequests.status,
      pickupAddress: towRequests.pickupAddress,
      vehicleType: towRequests.vehicleType,
      situation: towRequests.situation,
      driverName: towRequests.driverName,
      priceCents: towRequests.priceCents,
      createdAt: towRequests.createdAt,
    })
    .from(towRequests)
    .where(eq(towRequests.id, id))
    .limit(1);
  return job ?? null;
}

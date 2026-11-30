import "server-only";

import { desc, eq, sql } from "drizzle-orm";

import { getDb } from "@/lib/db/client";
import { demoRequests, organisations, users } from "@/lib/db/schema";

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "admin" | "dispatcher" | "viewer";
  active: boolean;
  organisationName: string | null;
  createdAt: Date;
}

/** Our staff first, then each business customer's users. */
export async function teamMembers(): Promise<TeamMember[]> {
  const db = getDb();
  if (!db) return [];
  return db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      active: users.active,
      organisationName: organisations.name,
      createdAt: users.createdAt,
    })
    .from(users)
    .leftJoin(organisations, eq(organisations.id, users.organisationId))
    .orderBy(sql`${users.organisationId} is not null`, users.name);
}

export async function demoRequestRows() {
  const db = getDb();
  if (!db) return [];
  return db.select().from(demoRequests).orderBy(desc(demoRequests.createdAt)).limit(100);
}

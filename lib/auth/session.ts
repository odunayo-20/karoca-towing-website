import "server-only";

import { createHash, randomBytes } from "node:crypto";

import { and, eq, gt, lt } from "drizzle-orm";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { cache } from "react";

import type { UserRole } from "@/lib/admin/options";
import { getDb } from "@/lib/db/client";
import { organisations, sessions, users } from "@/lib/db/schema";

const COOKIE = "session";
const SESSION_DAYS = 7;

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  /** Null for our own staff; set for a business customer's user. */
  organisationId: string | null;
  organisationName: string | null;
  targetArrivalMinutes: number | null;
}

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

/** Signs a user in: stores a session and sets the cookie. */
export async function startSession(userId: string): Promise<boolean> {
  const db = getDb();
  if (!db) return false;
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await db.insert(sessions).values({ tokenHash: hashToken(token), userId, expiresAt });
  // Sessions that ran out are no use to anyone; forget them now and then.
  if (Math.random() < 0.05) await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
  return true;
}

/** Signs the current browser out. */
export async function endSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE)?.value;
  cookieStore.delete(COOKIE);
  const db = getDb();
  if (token && db) await db.delete(sessions).where(eq(sessions.tokenHash, hashToken(token)));
}

/** The signed-in user for this request, or null. Looked up once per request. */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  // Whether a session is still valid depends on the current time, so this is request-time work.
  await connection();
  const token = (await cookies()).get(COOKIE)?.value;
  const db = getDb();
  if (!token || !db) return null;

  const [row] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      organisationId: users.organisationId,
      organisationName: organisations.name,
      targetArrivalMinutes: organisations.targetArrivalMinutes,
    })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .leftJoin(organisations, eq(organisations.id, users.organisationId))
    .where(and(eq(sessions.tokenHash, hashToken(token)), gt(sessions.expiresAt, new Date()), eq(users.active, true)))
    .limit(1);
  return row ?? null;
});

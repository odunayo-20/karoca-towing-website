import "server-only";

import { createHash, randomBytes } from "node:crypto";

import { and, eq, gt, lt, or } from "drizzle-orm";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { cache } from "react";

import type { UserRole } from "@/lib/admin/options";
import { getDb } from "@/lib/db/client";
import { organisations, sessions, users } from "@/lib/db/schema";

const COOKIE = "session";
/** Staff are signed out after this long without activity; every request pushes the deadline forward. */
const SESSION_MINUTES = 30;
/**
 * Whatever the activity, a session ends this long after sign-in, so a stolen
 * cookie cannot stay alive forever by being kept busy.
 */
const SESSION_MAX_HOURS = 12;
const SESSION_MAX_MS = SESSION_MAX_HOURS * 60 * 60 * 1000;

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
  const expiresAt = new Date(Date.now() + SESSION_MINUTES * 60 * 1000);
  await db.insert(sessions).values({ tokenHash: hashToken(token), userId, expiresAt });
  // Sessions that ran out, or passed the hard cap, are no use to anyone; forget them now and then.
  if (Math.random() < 0.05) {
    await db
      .delete(sessions)
      .where(
        or(lt(sessions.expiresAt, new Date()), lt(sessions.createdAt, new Date(Date.now() - SESSION_MAX_MS))),
      );
  }
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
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
      sessionExpiresAt: sessions.expiresAt,
      sessionCreatedAt: sessions.createdAt,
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
    .where(
      and(
        eq(sessions.tokenHash, hashToken(token)),
        gt(sessions.expiresAt, new Date()),
        // Past the hard cap the session is over, however recently it was used.
        gt(sessions.createdAt, new Date(Date.now() - SESSION_MAX_MS)),
        eq(users.active, true),
      ),
    )
    .limit(1);
  if (!row) return null;
  // Activity keeps the session alive: push the deadline out, but not on every single request,
  // and never past the hard cap.
  const { sessionExpiresAt, sessionCreatedAt, ...user } = row;
  const renewed = new Date(
    Math.min(Date.now() + SESSION_MINUTES * 60 * 1000, sessionCreatedAt.getTime() + SESSION_MAX_MS),
  );
  if (renewed.getTime() - sessionExpiresAt.getTime() > 60 * 1000) {
    await db.update(sessions).set({ expiresAt: renewed }).where(eq(sessions.tokenHash, hashToken(token)));
  }
  return user;
});

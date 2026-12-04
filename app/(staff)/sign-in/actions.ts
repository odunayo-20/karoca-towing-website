"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";

import { homePath } from "@/lib/auth/guard";
import { verifyPassword } from "@/lib/auth/password";
import { endSession, startSession } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { users } from "@/lib/db/schema";
import { clientIp } from "@/lib/forms/spam-guard";
import { isRateLimitedDb } from "@/lib/rate-limit-db";

export interface SignInState {
  error: string | null;
}

const credentials = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1).max(200),
});

/** Signs in with email and password. The same message is used for every failure to match. */
export async function signIn(_state: SignInState, formData: FormData): Promise<SignInState> {
  const parsed = credentials.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  const db = getDb();
  if (!db) return { error: "Sign-in is not available right now." };

  let signedIn: Awaited<ReturnType<typeof attemptSignIn>>;
  try {
    signedIn = await attemptSignIn(db, parsed);
  } catch (error) {
    // Already retried on the way; what is left is a database that cannot be reached.
    console.error("Sign-in could not reach the database.", error);
    return {
      error:
        "We could not reach the database. Check your internet connection and try again in a moment.",
    };
  }
  if (!("user" in signedIn) || !signedIn.user) return { error: signedIn.error ?? null };
  // Outside the try: redirect() works by throwing.
  redirect(homePath({ ...signedIn.user, organisationName: null, targetArrivalMinutes: null }));
}

async function attemptSignIn(
  db: NonNullable<ReturnType<typeof getDb>>,
  parsed: ReturnType<typeof credentials.safeParse>,
) {
  // Limits are kept in the database, so restarting the server does not reset them.
  // One counter per address and email slows guessing one account; one per address
  // slows trying many accounts.
  const ip = await clientIp();
  const window = 15 * 60 * 1000;
  const email = parsed.success ? parsed.data.email : "invalid";
  if (
    (await isRateLimitedDb(`sign-in:${ip}:${email}`, { limit: 8, windowMs: window })) ||
    (await isRateLimitedDb(`sign-in-ip:${ip}`, { limit: 30, windowMs: window })) ||
    // Whatever address the guesses come from, one account only gets so many tries an hour.
    (await isRateLimitedDb(`sign-in-email:${email}`, { limit: 20, windowMs: 60 * 60 * 1000 }))
  ) {
    return { error: "Too many attempts. Wait a few minutes and try again." };
  }

  const wrong = { error: "The email or password is not right." };
  if (!parsed.success) return wrong;

  const [user] = await db.select().from(users).where(eq(users.email, parsed.data.email)).limit(1);
  // Checked even for an unknown email, so the response time does not reveal it.
  const matches = await verifyPassword(parsed.data.password, user?.passwordHash ?? null);
  if (!user || !user.active || !matches) return wrong;

  if (!(await startSession(user.id))) return { error: "Sign-in is not available right now." };
  return { user };
}

/** Signs out and returns to the sign-in page. */
export async function signOut() {
  await endSession();
  redirect("/sign-in");
}

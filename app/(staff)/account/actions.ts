"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { getSessionUser, startSession } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { sessions, users } from "@/lib/db/schema";
import { isRateLimitedDb } from "@/lib/rate-limit-db";

export interface PasswordState {
  status: "idle" | "changed" | "error";
  message: string | null;
}

const input = z
  .object({
    current: z.string().min(1, "Enter your current password.").max(200),
    next: z.string().min(12, "The new password needs at least 12 characters.").max(200),
    confirm: z.string(),
  })
  .refine((value) => value.next === value.confirm, { error: "The two new passwords do not match." })
  .refine((value) => value.next !== value.current, { error: "Choose a password you have not used just now." });

/** Changes the signed-in user's own password. Every other browser is signed out. */
export async function changePassword(_state: PasswordState, formData: FormData): Promise<PasswordState> {
  const user = await getSessionUser();
  const db = getDb();
  if (!user || !db) return { status: "error", message: "You are not signed in." };

  // Someone who borrowed an open session must not be able to guess the current password.
  if (await isRateLimitedDb(`password:${user.id}`, { limit: 5, windowMs: 15 * 60 * 1000 })) {
    return { status: "error", message: "Too many attempts. Wait a few minutes and try again." };
  }

  const parsed = input.safeParse({
    current: formData.get("current"),
    next: formData.get("next"),
    confirm: formData.get("confirm"),
  });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message ?? "Check the details." };

  const [row] = await db.select({ hash: users.passwordHash }).from(users).where(eq(users.id, user.id)).limit(1);
  if (!row || !(await verifyPassword(parsed.data.current, row.hash))) {
    return { status: "error", message: "Your current password is not right." };
  }

  await db.update(users).set({ passwordHash: await hashPassword(parsed.data.next) }).where(eq(users.id, user.id));
  // A changed password signs out every browser, including this one; sign this one back in.
  await db.delete(sessions).where(eq(sessions.userId, user.id));
  await startSession(user.id);
  revalidatePath("/account");
  return { status: "changed", message: "Your password was changed. Other browsers were signed out." };
}

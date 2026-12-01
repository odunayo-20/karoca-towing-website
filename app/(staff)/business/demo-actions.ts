"use server";

import { z } from "zod";

import { getDb } from "@/lib/db/client";
import { demoRequests } from "@/lib/db/schema";
import { sendBusinessEmail } from "@/lib/email/send-email";
import { isOverAbuseLimit, isOverRateLimit, looksLikeBot } from "@/lib/forms/spam-guard";

export interface DemoState {
  status: "idle" | "sent" | "invalid" | "rateLimited" | "failed";
}

const text = (min: number, max: number) => z.string().trim().min(min).max(max);

const demoSchema = z.object({
  company: text(2, 120),
  contactName: text(2, 100),
  email: z.string().trim().toLowerCase().pipe(z.email()).pipe(z.string().max(160)),
  role: text(2, 100),
  country: text(2, 80),
  monthlyJobs: z.string().trim().max(60),
});

/** A company asks for a demo of the business area. Saved, and the business is told. */
export async function requestDemo(_state: DemoState, formData: FormData): Promise<DemoState> {
  const signals = {
    website: String(formData.get("website") ?? ""),
    fillTimeMs: Date.now() - Number(formData.get("openedAt") ?? Date.now()),
  };
  // Bots get the same answer as people, so they learn nothing.
  if (looksLikeBot(signals)) return { status: "sent" };
  if (await isOverRateLimit("demo-request")) return { status: "rateLimited" };

  const parsed = demoSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: "invalid" };
  const request = parsed.data;
  if (await isOverAbuseLimit("demo-request", request.email)) return { status: "rateLimited" };

  const db = getDb();
  if (!db) return { status: "failed" };
  try {
    await db.insert(demoRequests).values({ ...request, monthlyJobs: request.monthlyJobs || null });
  } catch (cause) {
    console.error("Saving the demo request failed:", cause);
    return { status: "failed" };
  }

  // The request is saved; an email failure is logged by the sender and does not lose it.
  await sendBusinessEmail({
    subject: `Business demo request: ${request.company}`,
    replyTo: request.email,
    text: [
      `Company: ${request.company}`,
      `Contact: ${request.contactName}, ${request.role}`,
      `Email: ${request.email}`,
      `Country: ${request.country}`,
      `Jobs a month: ${request.monthlyJobs || "-"}`,
    ].join("\n"),
  });
  return { status: "sent" };
}

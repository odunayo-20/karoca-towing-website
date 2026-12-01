"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import {
  databaseUnavailable,
  done,
  failed,
  notAllowed,
  type ActionResult,
} from "@/lib/admin/action-result";
import { userRoles } from "@/lib/admin/options";
import { actingUser, isStaff } from "@/lib/auth/guard";
import { hashPassword } from "@/lib/auth/password";
import { getDb } from "@/lib/db/client";
import { drivers, organisations, sessions, users } from "@/lib/db/schema";
import { isUuid } from "@/lib/uuid";

/** Only our own administrators manage customers and the team. */
const staffAdmin = () => actingUser((user) => isStaff(user) && user.role === "admin");

const refresh = () => revalidatePath("/admin", "layout");

const organisationInput = z.object({
  name: z.string().trim().min(2, "Enter the company name.").max(120),
  target: z.string().trim(),
  address: z.string().trim().max(200).optional(),
  taxId: z.string().trim().max(40).optional(),
});

/** Adds a business customer. The arrival target is the number of minutes agreed with them. */
export async function createOrganisation(input: z.input<typeof organisationInput>): Promise<ActionResult> {
  if (!(await staffAdmin())) return notAllowed;
  const db = getDb();
  if (!db) return databaseUnavailable;
  const parsed = organisationInput.safeParse(input);
  if (!parsed.success) return failed(parsed.error.issues[0]?.message ?? "Check the details.");

  let target: number | null = null;
  if (parsed.data.target) {
    target = Number(parsed.data.target);
    if (!Number.isInteger(target) || target < 1 || target > 1440) return failed("Enter a whole number of minutes, from 1 to 1440.");
  }
  try {
    await db.insert(organisations).values({
      name: parsed.data.name,
      targetArrivalMinutes: target,
      address: parsed.data.address || null,
      taxId: parsed.data.taxId || null,
    });
  } catch {
    return failed("A business with this name already exists.");
  }
  refresh();
  return done;
}

const detailsInput = z.object({
  id: z.uuid(),
  address: z.string().trim().max(200, "Keep the address under 200 characters."),
  taxId: z.string().trim().max(40, "Keep the tax number under 40 characters."),
});

/** Sets a business's billing address and tax number (OIB or VAT number), printed on its invoices. */
export async function updateOrganisationDetails(input: z.input<typeof detailsInput>): Promise<ActionResult> {
  if (!(await staffAdmin())) return notAllowed;
  const db = getDb();
  if (!db) return databaseUnavailable;
  const parsed = detailsInput.safeParse(input);
  if (!parsed.success) return failed(parsed.error.issues[0]?.message ?? "Check the details.");
  await db
    .update(organisations)
    .set({ address: parsed.data.address || null, taxId: parsed.data.taxId || null })
    .where(eq(organisations.id, parsed.data.id));
  refresh();
  return done;
}

/** Sets, changes or clears (empty text) the arrival target agreed with a business. */
export async function updateOrganisationTarget(id: string, target: string): Promise<ActionResult> {
  if (!(await staffAdmin())) return notAllowed;
  const db = getDb();
  if (!db) return databaseUnavailable;
  if (!z.uuid().safeParse(id).success) return failed("This business was not found.");

  let minutes: number | null = null;
  if (target.trim()) {
    minutes = Number(target.trim());
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) return failed("Enter a whole number of minutes, from 1 to 1440.");
  }
  await db.update(organisations).set({ targetArrivalMinutes: minutes }).where(eq(organisations.id, id));
  refresh();
  return done;
}

const userInput = z.object({
  name: z.string().trim().min(2, "Enter the person's name.").max(100),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address.")),
  role: z.enum(userRoles),
  organisationId: z.string(),
  password: z.string().min(12, "The password needs at least 12 characters.").max(200),
});

/** Adds a staff member (no business) or a business customer's user. */
export async function createUser(input: z.input<typeof userInput>): Promise<ActionResult> {
  if (!(await staffAdmin())) return notAllowed;
  const db = getDb();
  if (!db) return databaseUnavailable;
  const parsed = userInput.safeParse(input);
  if (!parsed.success) return failed(parsed.error.issues[0]?.message ?? "Check the details.");
  const { organisationId, password, ...rest } = parsed.data;
  if (organisationId && !z.uuid().safeParse(organisationId).success) return failed("Choose a business from the list.");

  try {
    await db.insert(users).values({
      ...rest,
      passwordHash: await hashPassword(password),
      organisationId: organisationId || null,
    });
  } catch {
    return failed("A user with this email already exists.");
  }
  refresh();
  return done;
}

/** Turns a user's access off or on. Turning it off also signs them out everywhere. */
export async function setUserActive(id: string, active: boolean): Promise<ActionResult> {
  const admin = await staffAdmin();
  if (!admin) return notAllowed;
  const db = getDb();
  if (!db) return databaseUnavailable;
  if (!z.uuid().safeParse(id).success) return failed("This user was not found.");
  if (id === admin.id) return failed("You cannot turn off your own access.");

  await db.update(users).set({ active }).where(eq(users.id, id));
  if (!active) await db.delete(sessions).where(eq(sessions.userId, id));
  refresh();
  return done;
}

/** Sets a new password for a user and signs them out everywhere. */
export async function resetPassword(id: string, password: string): Promise<ActionResult> {
  if (!(await staffAdmin())) return notAllowed;
  const db = getDb();
  if (!db) return databaseUnavailable;
  if (!z.uuid().safeParse(id).success) return failed("This user was not found.");
  if (password.length < 12 || password.length > 200) return failed("The password needs at least 12 characters.");

  await db.update(users).set({ passwordHash: await hashPassword(password) }).where(eq(users.id, id));
  await db.delete(sessions).where(eq(sessions.userId, id));
  refresh();
  return done;
}

const driverInput = z.object({
  name: z.string().trim().min(2, "Enter the driver's name.").max(80),
  phone: z.string().trim().max(30, "Keep the phone number under 30 characters."),
});

/** Adds a driver who can be assigned to jobs. */
export async function createDriver(input: z.input<typeof driverInput>): Promise<ActionResult> {
  if (!(await staffAdmin())) return notAllowed;
  const db = getDb();
  if (!db) return databaseUnavailable;
  const parsed = driverInput.safeParse(input);
  if (!parsed.success) return failed(parsed.error.issues[0]?.message ?? "Check the details.");
  await db.insert(drivers).values({ name: parsed.data.name, phone: parsed.data.phone || null });
  refresh();
  return done;
}

/** Turns a driver off or on. A driver who is off stays on their old jobs but cannot get new ones. */
export async function setDriverActive(id: string, active: boolean): Promise<ActionResult> {
  if (!(await staffAdmin())) return notAllowed;
  const db = getDb();
  if (!db) return databaseUnavailable;
  if (!isUuid(id)) return failed("This driver was not found.");
  await db.update(drivers).set({ active }).where(eq(drivers.id, id));
  refresh();
  return done;
}

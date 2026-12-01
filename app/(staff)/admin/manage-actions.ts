"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { done, failed, type ActionResult } from "@/lib/admin/action-result";
import { getAdminI18n } from "@/lib/admin/i18n/server";
import type { AdminDictionary } from "@/lib/admin/i18n/types";
import { userRoles } from "@/lib/admin/options";
import { actingUser, isStaff } from "@/lib/auth/guard";
import { hashPassword } from "@/lib/auth/password";
import { getDb } from "@/lib/db/client";
import { drivers, organisations, sessions, users } from "@/lib/db/schema";
import { isUuid } from "@/lib/uuid";

/** Only our own administrators manage customers and the team. */
const staffAdmin = () => actingUser((user) => isStaff(user) && user.role === "admin");

const refresh = () => revalidatePath("/admin", "layout");

type Errors = AdminDictionary["forms"]["errors"];

const organisationInput = (e: Errors) =>
  z.object({
    name: z.string().trim().min(2, e.companyName).max(120),
    target: z.string().trim(),
    address: z.string().trim().max(200).optional(),
    taxId: z.string().trim().max(40).optional(),
  });

/** Adds a business customer. The arrival target is the number of minutes agreed with them. */
export async function createOrganisation(input: z.input<ReturnType<typeof organisationInput>>): Promise<ActionResult> {
  const { t } = await getAdminI18n();
  const e = t.forms.errors;
  if (!(await staffAdmin())) return failed(e.notAllowed);
  const db = getDb();
  if (!db) return failed(e.databaseUnavailable);
  const parsed = organisationInput(e).safeParse(input);
  if (!parsed.success) return failed(parsed.error.issues[0]?.message ?? e.checkDetails);

  let target: number | null = null;
  if (parsed.data.target) {
    target = Number(parsed.data.target);
    if (!Number.isInteger(target) || target < 1 || target > 1440) return failed(e.targetRange);
  }
  try {
    await db.insert(organisations).values({
      name: parsed.data.name,
      targetArrivalMinutes: target,
      address: parsed.data.address || null,
      taxId: parsed.data.taxId || null,
    });
  } catch {
    return failed(e.businessExists);
  }
  refresh();
  return done;
}

const detailsInput = (e: Errors) =>
  z.object({
    id: z.uuid(),
    address: z.string().trim().max(200, e.addressTooLong),
    taxId: z.string().trim().max(40, e.taxTooLong),
  });

/** Sets a business's billing address and tax number (OIB or VAT number), printed on its invoices. */
export async function updateOrganisationDetails(input: z.input<ReturnType<typeof detailsInput>>): Promise<ActionResult> {
  const { t } = await getAdminI18n();
  const e = t.forms.errors;
  if (!(await staffAdmin())) return failed(e.notAllowed);
  const db = getDb();
  if (!db) return failed(e.databaseUnavailable);
  const parsed = detailsInput(e).safeParse(input);
  if (!parsed.success) return failed(parsed.error.issues[0]?.message ?? e.checkDetails);
  await db
    .update(organisations)
    .set({ address: parsed.data.address || null, taxId: parsed.data.taxId || null })
    .where(eq(organisations.id, parsed.data.id));
  refresh();
  return done;
}

/** Sets, changes or clears (empty text) the arrival target agreed with a business. */
export async function updateOrganisationTarget(id: string, target: string): Promise<ActionResult> {
  const { t } = await getAdminI18n();
  const e = t.forms.errors;
  if (!(await staffAdmin())) return failed(e.notAllowed);
  const db = getDb();
  if (!db) return failed(e.databaseUnavailable);
  if (!z.uuid().safeParse(id).success) return failed(e.businessNotFound);

  let minutes: number | null = null;
  if (target.trim()) {
    minutes = Number(target.trim());
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) return failed(e.targetRange);
  }
  await db.update(organisations).set({ targetArrivalMinutes: minutes }).where(eq(organisations.id, id));
  refresh();
  return done;
}

const userInput = (e: Errors) =>
  z.object({
    name: z.string().trim().min(2, e.personName).max(100),
    email: z.string().trim().toLowerCase().pipe(z.email(e.validEmail)),
    role: z.enum(userRoles),
    organisationId: z.string(),
    password: z.string().min(12, e.passwordShort).max(200),
  });

/** Adds a staff member (no business) or a business customer's user. */
export async function createUser(input: z.input<ReturnType<typeof userInput>>): Promise<ActionResult> {
  const { t } = await getAdminI18n();
  const e = t.forms.errors;
  if (!(await staffAdmin())) return failed(e.notAllowed);
  const db = getDb();
  if (!db) return failed(e.databaseUnavailable);
  const parsed = userInput(e).safeParse(input);
  if (!parsed.success) return failed(parsed.error.issues[0]?.message ?? e.checkDetails);
  const { organisationId, password, ...rest } = parsed.data;
  if (organisationId && !z.uuid().safeParse(organisationId).success) return failed(e.chooseBusiness);

  try {
    await db.insert(users).values({
      ...rest,
      passwordHash: await hashPassword(password),
      organisationId: organisationId || null,
    });
  } catch {
    return failed(e.userExists);
  }
  refresh();
  return done;
}

/** Turns a user's access off or on. Turning it off also signs them out everywhere. */
export async function setUserActive(id: string, active: boolean): Promise<ActionResult> {
  const { t } = await getAdminI18n();
  const e = t.forms.errors;
  const admin = await staffAdmin();
  if (!admin) return failed(e.notAllowed);
  const db = getDb();
  if (!db) return failed(e.databaseUnavailable);
  if (!z.uuid().safeParse(id).success) return failed(e.userNotFound);
  if (id === admin.id) return failed(e.cannotTurnOffSelf);

  await db.update(users).set({ active }).where(eq(users.id, id));
  if (!active) await db.delete(sessions).where(eq(sessions.userId, id));
  refresh();
  return done;
}

/** Sets a new password for a user and signs them out everywhere. */
export async function resetPassword(id: string, password: string): Promise<ActionResult> {
  const { t } = await getAdminI18n();
  const e = t.forms.errors;
  if (!(await staffAdmin())) return failed(e.notAllowed);
  const db = getDb();
  if (!db) return failed(e.databaseUnavailable);
  if (!z.uuid().safeParse(id).success) return failed(e.userNotFound);
  if (password.length < 12 || password.length > 200) return failed(e.passwordShort);

  await db.update(users).set({ passwordHash: await hashPassword(password) }).where(eq(users.id, id));
  await db.delete(sessions).where(eq(sessions.userId, id));
  refresh();
  return done;
}

const driverInput = (e: Errors) =>
  z.object({
    name: z.string().trim().min(2, e.driverName).max(80),
    phone: z.string().trim().max(30, e.phoneTooLong),
  });

/** Adds a driver who can be assigned to jobs. */
export async function createDriver(input: z.input<ReturnType<typeof driverInput>>): Promise<ActionResult> {
  const { t } = await getAdminI18n();
  const e = t.forms.errors;
  if (!(await staffAdmin())) return failed(e.notAllowed);
  const db = getDb();
  if (!db) return failed(e.databaseUnavailable);
  const parsed = driverInput(e).safeParse(input);
  if (!parsed.success) return failed(parsed.error.issues[0]?.message ?? e.checkDetails);
  await db.insert(drivers).values({ name: parsed.data.name, phone: parsed.data.phone || null });
  refresh();
  return done;
}

/** Turns a driver off or on. A driver who is off stays on their old jobs but cannot get new ones. */
export async function setDriverActive(id: string, active: boolean): Promise<ActionResult> {
  const { t } = await getAdminI18n();
  const e = t.forms.errors;
  if (!(await staffAdmin())) return failed(e.notAllowed);
  const db = getDb();
  if (!db) return failed(e.databaseUnavailable);
  if (!isUuid(id)) return failed(e.driverNotFound);
  await db.update(drivers).set({ active }).where(eq(drivers.id, id));
  refresh();
  return done;
}

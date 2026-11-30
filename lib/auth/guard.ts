import "server-only";

import { redirect } from "next/navigation";

import { getSessionUser, type SessionUser } from "./session";

/** Our own staff have no organisation; business customers belong to one. */
export const isStaff = (user: SessionUser) => user.organisationId === null;

/** Staff and business users who may change jobs. Viewers can only look. */
export const canEditJobs = (user: SessionUser) => user.role !== "viewer";

/** Only our own administrators manage invoices. */
export const canManageInvoices = (user: SessionUser) => isStaff(user) && user.role === "admin";

/** Where a user lands after signing in. */
export const homePath = (user: SessionUser) => (isStaff(user) ? "/admin" : "/business/overview");

/** For pages: the signed-in user, or a redirect to the sign-in page. */
export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/sign-in");
  return user;
}

/** For the business area: staff are sent to the matching staff console page instead. */
export async function requirePortalUser(staffPath: string): Promise<SessionUser> {
  const user = await requireUser();
  if (isStaff(user)) redirect(staffPath);
  return user;
}

/** For the staff console: staff only. */
export async function requireStaff(): Promise<SessionUser> {
  const user = await requireUser();
  if (!isStaff(user)) redirect(homePath(user));
  return user;
}

/** For server actions, which must answer rather than redirect: null when not allowed. */
export async function actingUser(
  allowed: (user: SessionUser) => boolean,
): Promise<SessionUser | null> {
  const user = await getSessionUser();
  return user && allowed(user) ? user : null;
}

/** What an admin server action tells the browser. Messages are safe to show. */
export type ActionResult = { ok: true } | { ok: false; error: string };

export const done: ActionResult = { ok: true };
export const failed = (error: string): ActionResult => ({ ok: false, error });

export const databaseUnavailable = failed("The database is not available right now.");
export const notAllowed = failed("You are not allowed to do that.");

/** Euro text such as "125", "125.5" or "125,50" as cents; null for empty; undefined if invalid. */
export function parsePrice(text: string): number | null | undefined {
  const value = text.trim();
  if (value === "") return null;
  if (!/^\d{1,6}([.,]\d{1,2})?$/.test(value)) return undefined;
  return Math.round(Number(value.replace(",", ".")) * 100);
}

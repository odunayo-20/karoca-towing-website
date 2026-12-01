import { expect, type Page } from "@playwright/test";

export const adminEmail = process.env.E2E_ADMIN_EMAIL;
export const adminPassword = process.env.E2E_ADMIN_PASSWORD;
export const hasAdmin = Boolean(adminEmail && adminPassword);

/** Signs in as the test administrator and waits for the console. */
export async function signInAsAdmin(page: Page) {
  await page.goto("/sign-in");
  await page.locator("#email").fill(adminEmail!);
  await page.locator("#password").fill(adminPassword!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL("**/admin");
}

/** Removes every job whose customer name starts with `prefix`, so a test leaves nothing behind. */
export async function deleteJobsNamed(page: Page, prefix: string) {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    await page.goto(`/admin/jobs?q=${encodeURIComponent(prefix)}`);
    await page.waitForSelector("h1:has-text('Jobs')");
    const row = page.locator("tbody tr", { hasText: prefix }).first();
    if ((await row.count()) === 0) return;
    await row.locator("a").first().click();
    // A new or cancelled job can be deleted straight away; one that was moved on is cancelled first.
    const deleteButton = page.getByRole("button", { name: "Delete job…" });
    await deleteButton.or(page.getByRole("button", { name: "Cancel job", exact: true })).first().waitFor();
    if (!(await deleteButton.isVisible())) {
      await page.getByRole("button", { name: "Cancel job", exact: true }).click();
      await page.getByLabel("Why is this job cancelled?").fill("test cleanup");
      await page.getByRole("button", { name: "Cancel this job" }).click();
      await expect(deleteButton).toBeVisible();
    }
    await page.getByRole("button", { name: "Delete job…" }).click();
    await page.getByRole("button", { name: "Delete job", exact: true }).click();
    // The page returns to the list; the loop then looks again for any job still left.
    await page.waitForURL(/\/admin\/jobs(\?|$)/);
    await page.waitForTimeout(1500);
  }
}

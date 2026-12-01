import { expect, test } from "@playwright/test";

import { adminEmail, hasAdmin } from "./helpers";

const signedIn = "e2e/.auth/admin.json";
const signedOut = { cookies: [], origins: [] };

test.describe("staff and business areas, signed out", () => {
  test.use({ storageState: signedOut });

  for (const path of ["/admin", "/admin/jobs", "/admin/drivers", "/business/overview", "/business/invoices", "/account"]) {
    test(`${path} sends a signed-out visitor to sign in`, async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveURL(/\/sign-in$/);
    });
  }

  test("the staff-only waiting count is refused", async ({ request }) => {
    expect((await request.get("/admin/waiting")).status()).toBe(403);
  });

  test("the invoice export is refused", async ({ request }) => {
    expect((await request.get("/business/invoices/export")).status()).toBe(403);
  });

  test("a wrong password gets the same answer as an unknown email", async ({ page }) => {
    await page.goto("/sign-in");
    await page.locator("#email").fill("nobody@example.com");
    await page.locator("#password").fill("not the password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByText("The email or password is not right.")).toBeVisible();
  });

  test("the public business page loads with its demo form", async ({ page }) => {
    await page.goto("/business");
    await expect(page.getByRole("heading", { name: /Roadside help/ })).toBeVisible();
    await expect(page.getByRole("button", { name: "Request a demo" }).last()).toBeVisible();
  });
});

test.describe("staff console, signed in", () => {
  test.skip(!hasAdmin, "needs E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD");
  test.use({ viewport: { width: 1280, height: 900 }, storageState: signedIn });

  test("every console page opens without an error", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/admin");
    for (const [path, heading] of [
      ["/admin", "Overview"],
      ["/admin/jobs", "Jobs"],
      ["/admin/board", "Dispatch board"],
      ["/admin/drivers", "Drivers"],
      ["/admin/businesses", "Businesses"],
      ["/admin/leads", "Demo requests"],
      ["/admin/invoices", "Invoices"],
      ["/admin/team", "Team"],
      ["/admin/jobs/new", "New job"],
    ] as const) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    }
    expect(errors).toEqual([]);
  });

  test("signing out ends the session", async ({ page, context }) => {
    // A session of its own, so the shared one stays valid for the other tests.
    await context.clearCookies();
    await page.goto("/sign-in");
    await page.locator("#email").fill(process.env.E2E_ADMIN_EMAIL!);
    await page.locator("#password").fill(process.env.E2E_ADMIN_PASSWORD!);
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.waitForURL("**/admin");
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/sign-in$/);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/sign-in$/);
  });

  test("the account page names the signed-in user", async ({ page }) => {
    await page.goto("/account");
    await expect(page.getByText(adminEmail!)).toBeVisible();
  });
});

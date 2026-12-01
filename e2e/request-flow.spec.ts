import { expect, test, type Page } from "@playwright/test";

import { deleteJobsNamed, hasAdmin } from "./helpers";

const customer = "E2E Test Customer";

/** Walks the customer flow to the review step. */
async function fillRequest(page: Page) {
  await page.goto("/en/request");
  await page.waitForSelector("form h2");
  await page.getByRole("combobox", { name: "Address or location" }).fill("Obala kneza Branimira 1, Zadar");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.locator("form h2")).toHaveText("What happened?");
  await page.getByText("Flat tyre", { exact: true }).click();
  await page.getByText("Car", { exact: true }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.locator("form h2")).toHaveText("Where should we take it?");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.locator("form h2")).toHaveText("How can we reach you?");
  await page.getByLabel("Name").fill(customer);
  await page.getByLabel("Phone").fill("+385 91 000 0000");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.locator("form h2")).toHaveText("Check and send");
  // The form is turned away as a bot if it is sent within a few seconds of opening.
  await page.waitForTimeout(3500);
}

test.describe("customer request flow", () => {
  test("blocks a step until its questions are answered", async ({ page }) => {
    await page.goto("/en/request");
    await page.waitForSelector("form h2");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByText("Please enter where the vehicle is.")).toBeVisible();
    await expect(page.locator("form h2")).toHaveText("Where is the vehicle?");
  });

  test("sends back to the first unanswered step when a later step is opened directly", async ({ page }) => {
    await page.goto("/en/request?step=review");
    await expect(page.locator("form h2")).toHaveText("Where is the vehicle?");
  });

  test("shows the 112 notice for an accident", async ({ page }) => {
    await page.goto("/en/request");
    await page.waitForSelector("form h2");
    await page.getByRole("combobox", { name: "Address or location" }).fill("Zadar");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.locator("form h2")).toHaveText("What happened?");
    await page.getByText("Accident", { exact: true }).click();
    await expect(page.getByText("If anyone is hurt, call 112 first.")).toBeVisible();
  });

  test("a request is saved, confirmed to the customer, and followed on its status page", async ({ page, browser }) => {
    test.skip(!hasAdmin, "needs E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD to clean up the test job");
    await fillRequest(page);
    await page.getByRole("button", { name: "Send request" }).click();

    // The customer is never told it failed once the request is saved.
    await expect(page.getByRole("heading", { name: "Request received" })).toBeVisible({ timeout: 60_000 });
    await page.getByRole("link", { name: "Follow your request" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Your request #");
    await expect(page.getByText("Obala kneza Branimira 1")).toBeVisible();

    const admin = await (
      await browser.newContext({ viewport: { width: 1280, height: 900 }, storageState: "e2e/.auth/admin.json" })
    ).newPage();
    try {
      await admin.goto(`/admin/jobs?q=${encodeURIComponent(customer)}`);
      await expect(admin.locator("tbody tr", { hasText: customer })).toHaveCount(1);
    } finally {
      await deleteJobsNamed(admin, customer);
      await admin.context().close();
    }
  });

  test("an unknown status link is not found", async ({ page }) => {
    await page.goto("/en/request/3f1c1f4a-0000-4000-8000-000000000001");
    await expect(page.getByText(/not found|404/i).first()).toBeVisible();
  });
});

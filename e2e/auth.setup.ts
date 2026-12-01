import { test as setup } from "@playwright/test";

import { hasAdmin, signInAsAdmin } from "./helpers";

export const adminState = "e2e/.auth/admin.json";

/** Signs in once and keeps the session, so the suite stays under the sign-in limit. */
setup("sign in as the test administrator", async ({ page }) => {
  setup.skip(!hasAdmin, "needs E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD");
  await signInAsAdmin(page);
  await page.context().storageState({ path: adminState });
});

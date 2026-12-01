import { defineConfig } from "@playwright/test";

/**
 * Browser tests of the real site. They need the app running (`npm run dev` or
 * `npm start`) and use the installed Google Chrome, so no browser download is
 * needed. They write real jobs to the database the app is connected to and
 * delete them afterwards, so point the app at a test database (a Neon branch).
 *
 *   E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD   a staff administrator (needed for most tests)
 *   E2E_BASE_URL                           defaults to http://localhost:3000
 */
export default defineConfig({
  testDir: "./e2e",
  timeout: 120_000,
  expect: { timeout: 30_000 },
  workers: 1,
  reporter: [["list"]],
  projects: [
    { name: "setup", testMatch: /auth\.setup\.ts/ },
    { name: "site", testIgnore: /auth\.setup\.ts/, dependencies: ["setup"] },
  ],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000",
    channel: "chrome",
    viewport: { width: 390, height: 844 },
    navigationTimeout: 90_000,
    actionTimeout: 45_000,
  },
});

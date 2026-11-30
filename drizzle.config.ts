import { defineConfig } from "drizzle-kit";

/** Migrations are generated from lib/db/schema.ts into ./drizzle. */
export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  // Only needed to apply migrations (`npm run db:migrate`), not to generate them.
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});

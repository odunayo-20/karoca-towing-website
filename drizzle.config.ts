import { defineConfig } from "drizzle-kit";

// drizzle-kit does not read Next.js env files, so load .env.local here when it exists.
try {
  process.loadEnvFile(".env.local");
} catch {
  // No local file: the variables may come from the shell or the host.
}

/** Migrations are generated from lib/db/schema.ts into ./drizzle. */
export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  // Only needed to apply migrations (`npm run db:migrate`), not to generate them.
  // Migrations prefer the direct (unpooled) connection when there is one.
  dbCredentials: { url: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? "" },
});

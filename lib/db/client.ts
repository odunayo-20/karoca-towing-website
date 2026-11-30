import "server-only";

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

import * as schema from "./schema";

function connect() {
  const url = process.env.DATABASE_URL;
  return url ? drizzle({ client: neon(url), schema }) : null;
}

let db: ReturnType<typeof connect> | undefined;

/** The database, or null when DATABASE_URL is not set. */
export function getDb() {
  if (db === undefined) {
    db = connect();
    if (!db) console.error("The database is not configured: set DATABASE_URL.");
  }
  return db;
}

import "server-only";

import { neon, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

import * as schema from "./schema";

/** How long one attempt to reach the database may take, and how many attempts are made. */
const ATTEMPT_TIMEOUT_MS = 8_000;
const ATTEMPTS = 3;

/**
 * fetch that tries again when the connection itself fails (a dropped or timed-out
 * network). Only a request that never got an answer is repeated; an answer from the
 * database, even an error, is returned as it is.
 */
async function fetchWithRetry(input: string | URL | Request, init?: RequestInit) {
  let lastError: unknown;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      return await fetch(input, { ...init, signal: AbortSignal.timeout(ATTEMPT_TIMEOUT_MS) });
    } catch (error) {
      lastError = error;
      if (attempt < ATTEMPTS) await new Promise((resolve) => setTimeout(resolve, 300 * attempt));
    }
  }
  throw lastError;
}

function connect() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  neonConfig.fetchFunction = fetchWithRetry;
  return drizzle({ client: neon(url), schema });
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

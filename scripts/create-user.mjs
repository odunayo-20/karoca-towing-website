// Creates a staff or business user. Run from the project folder:
//
//   NEW_USER_PASSWORD='a long password' npm run user:create -- \
//     --email you@example.com --name "Your Name" --role admin
//
// A business customer's user also takes --org "Company name" (created if new)
// and optionally --target <minutes> to set the contract arrival target.
import { randomBytes, scrypt } from "node:crypto";
import { parseArgs } from "node:util";

import { neon } from "@neondatabase/serverless";

const { values } = parseArgs({
  options: {
    email: { type: "string" },
    name: { type: "string" },
    role: { type: "string" },
    org: { type: "string" },
    target: { type: "string" },
  },
});
const password = process.env.NEW_USER_PASSWORD;
const email = values.email?.trim().toLowerCase();
const roles = ["admin", "dispatcher", "viewer"];

if (!process.env.DATABASE_URL) fail("DATABASE_URL is not set.");
if (!email || !values.name || !roles.includes(values.role)) {
  fail("Usage: --email <email> --name <name> --role admin|dispatcher|viewer [--org <company>] [--target <minutes>]");
}
if (!password || password.length < 12) fail("Set NEW_USER_PASSWORD to a password of at least 12 characters.");

// The same format as lib/auth/password.ts: scrypt$salt$hash, both base64.
const salt = randomBytes(16);
const key = await new Promise((resolve, reject) =>
  scrypt(password, salt, 64, (error, derived) => (error ? reject(error) : resolve(derived))),
);
const passwordHash = `scrypt$${salt.toString("base64")}$${key.toString("base64")}`;

const sql = neon(process.env.DATABASE_URL);
let organisationId = null;
if (values.org) {
  const target = values.target ? Number(values.target) : null;
  const [organisation] = await sql`
    INSERT INTO organisations (name, target_arrival_minutes)
    VALUES (${values.org}, ${target})
    ON CONFLICT (name) DO UPDATE SET target_arrival_minutes = COALESCE(${target}, organisations.target_arrival_minutes)
    RETURNING id`;
  organisationId = organisation.id;
}
await sql`
  INSERT INTO users (email, name, password_hash, role, organisation_id)
  VALUES (${email}, ${values.name}, ${passwordHash}, ${values.role}, ${organisationId})`;
console.log(`Created ${values.role} ${email}${values.org ? ` for ${values.org}` : " (staff)"}.`);

function fail(message) {
  console.error(message);
  process.exit(1);
}

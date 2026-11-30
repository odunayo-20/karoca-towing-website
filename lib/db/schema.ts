import {
  boolean,
  date,
  doublePrecision,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { invoiceStatuses, jobSources, jobStatuses, userRoles } from "@/lib/admin/options";
import { paymentMethods, situations, vehicleTypes } from "@/lib/tow-request/options";

export const situationEnum = pgEnum("situation", situations);
export const vehicleTypeEnum = pgEnum("vehicle_type", vehicleTypes);
export const paymentMethodEnum = pgEnum("payment_method", paymentMethods);
export const userRoleEnum = pgEnum("user_role", userRoles);
export const jobStatusEnum = pgEnum("job_status", jobStatuses);
export const jobSourceEnum = pgEnum("job_source", jobSources);
export const invoiceStatusEnum = pgEnum("invoice_status", invoiceStatuses);

/** A business customer (insurer, fleet or garage) with its own sign-ins and invoices. */
export const organisations = pgTable("organisations", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
  /** Contract target in minutes from request to arrival; null until agreed. */
  targetArrivalMinutes: integer("target_arrival_minutes"),
  /** Billing address and tax number (OIB or VAT number), printed on invoices. */
  address: text("address"),
  taxId: text("tax_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** A person who signs in: our own staff (no organisation) or a business customer's user. */
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  /** Always stored lower case. */
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  /** scrypt hash with its own salt; never the password itself. */
  passwordHash: text("password_hash").notNull(),
  role: userRoleEnum("role").notNull(),
  organisationId: uuid("organisation_id").references(() => organisations.id),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** A signed-in browser. Only a hash of the cookie value is stored. */
export const sessions = pgTable("sessions", {
  tokenHash: text("token_hash").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** One invoice per organisation and period; the lines are the jobs that point at it. */
export const invoices = pgTable("invoices", {
  id: uuid("id").primaryKey().defaultRandom(),
  number: integer("number").generatedAlwaysAsIdentity({ startWith: 1 }).notNull().unique(),
  organisationId: uuid("organisation_id")
    .notNull()
    .references(() => organisations.id),
  periodStart: date("period_start", { mode: "string" }).notNull(),
  periodEnd: date("period_end", { mode: "string" }).notNull(),
  dueOn: date("due_on", { mode: "string" }).notNull(),
  status: invoiceStatusEnum("status").notNull().default("open"),
  /** When staff recorded the payment. */
  paidAt: timestamp("paid_at", { withTimezone: true }),
  /** The day the money arrived, as entered by staff. */
  paidOn: date("paid_on", { mode: "string" }),
  paidBy: uuid("paid_by").references(() => users.id),
  /** Bank reference or note about the payment. */
  paymentReference: text("payment_reference"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** A tow job: sent from the website, taken by phone, or booked by a business customer. */
export const towRequests = pgTable("tow_requests", {
  /** Random, so it can appear in the customer's status page URL without being guessed. */
  id: uuid("id").primaryKey().defaultRandom(),
  /** Short number the customer and the business say on the phone. */
  reference: integer("reference").generatedAlwaysAsIdentity({ startWith: 1001 }).notNull().unique(),
  /** One per request flow, so a double submit returns the first request. */
  idempotencyKey: uuid("idempotency_key").notNull().unique(),
  locale: text("locale").notNull(),

  pickupAddress: text("pickup_address").notNull(),
  pickupLat: doublePrecision("pickup_lat"),
  pickupLng: doublePrecision("pickup_lng"),
  pickupNote: text("pickup_note"),

  situation: situationEnum("situation").notNull(),
  vehicleType: vehicleTypeEnum("vehicle_type").notNull(),
  plate: text("plate"),

  /** Null when the customer asked for advice on where to take the vehicle. */
  destinationAddress: text("destination_address"),
  destinationLat: doublePrecision("destination_lat"),
  destinationLng: doublePrecision("destination_lng"),

  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone").notNull(),
  customerEmail: text("customer_email"),
  paymentMethod: paymentMethodEnum("payment_method").notNull(),
  notes: text("notes"),

  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  /** Set once the business was alerted; a retried submit alerts again while it is null. */
  notifiedAt: timestamp("notified_at", { withTimezone: true }),

  status: jobStatusEnum("status").notNull().default("new"),
  source: jobSourceEnum("source").notNull().default("website"),
  /** The business customer that booked or pays for this job, if any. */
  organisationId: uuid("organisation_id").references(() => organisations.id),
  /** Policy or claim number given by a business customer. */
  claimReference: text("claim_reference"),
  costCentre: text("cost_centre"),
  /** Agreed price in euro cents, set by staff; null until agreed. */
  priceCents: integer("price_cents"),
  /** Free text: the driver who took the job. */
  driverName: text("driver_name"),
  /** When the vehicle should be collected, for jobs booked ahead. */
  scheduledFor: timestamp("scheduled_for", { withTimezone: true }),
  arrivedAt: timestamp("arrived_at", { withTimezone: true }),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
  invoiceId: uuid("invoice_id").references(() => invoices.id),
  /** A business customer's objection to this job on an invoice. */
  disputedAt: timestamp("disputed_at", { withTimezone: true }),
  disputeReason: text("dispute_reason"),
  createdBy: uuid("created_by").references(() => users.id),
});

/** The audit trail of a job: who changed what, and why. */
export const jobEvents = pgTable("job_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  jobId: uuid("job_id")
    .notNull()
    .references(() => towRequests.id, { onDelete: "cascade" }),
  userId: uuid("user_id").references(() => users.id),
  /** "created", "status", "price", "driver", "note", "dispute" or "invoice". */
  kind: text("kind").notNull(),
  detail: text("detail").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** A company asking for a demo on the business page. */
export const demoRequests = pgTable("demo_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  company: text("company").notNull(),
  contactName: text("contact_name").notNull(),
  email: text("email").notNull(),
  role: text("role").notNull(),
  country: text("country").notNull(),
  monthlyJobs: text("monthly_jobs"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Attempt counters that survive restarts, for sign-in limits. The key is a hash, never an address or email. */
export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
});

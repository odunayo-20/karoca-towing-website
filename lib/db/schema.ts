import {
  doublePrecision,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { paymentMethods, situations, vehicleTypes } from "@/lib/tow-request/options";

export const situationEnum = pgEnum("situation", situations);
export const vehicleTypeEnum = pgEnum("vehicle_type", vehicleTypes);
export const paymentMethodEnum = pgEnum("payment_method", paymentMethods);

/** A tow request sent from the website. The business calls the customer back. */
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
});

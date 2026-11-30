CREATE TYPE "public"."payment_method" AS ENUM('cash', 'card');--> statement-breakpoint
CREATE TYPE "public"."situation" AS ENUM('wontStart', 'accident', 'flatTyre', 'outOfFuel', 'lockedOut', 'stuck');--> statement-breakpoint
CREATE TYPE "public"."vehicle_type" AS ENUM('car', 'van', 'motorbike', 'truck');--> statement-breakpoint
CREATE TABLE "tow_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"reference" integer GENERATED ALWAYS AS IDENTITY (sequence name "tow_requests_reference_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1001 CACHE 1),
	"idempotency_key" uuid NOT NULL,
	"locale" text NOT NULL,
	"pickup_address" text NOT NULL,
	"pickup_lat" double precision,
	"pickup_lng" double precision,
	"pickup_note" text,
	"situation" "situation" NOT NULL,
	"vehicle_type" "vehicle_type" NOT NULL,
	"plate" text,
	"destination_address" text,
	"destination_lat" double precision,
	"destination_lng" double precision,
	"customer_name" text NOT NULL,
	"customer_phone" text NOT NULL,
	"customer_email" text,
	"payment_method" "payment_method" NOT NULL,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"notified_at" timestamp with time zone,
	CONSTRAINT "tow_requests_reference_unique" UNIQUE("reference"),
	CONSTRAINT "tow_requests_idempotency_key_unique" UNIQUE("idempotency_key")
);

CREATE INDEX "job_events_job_idx" ON "job_events" USING btree ("job_id");--> statement-breakpoint
CREATE INDEX "sessions_user_idx" ON "sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "tow_requests_org_status_idx" ON "tow_requests" USING btree ("organisation_id","status");--> statement-breakpoint
CREATE INDEX "tow_requests_invoice_idx" ON "tow_requests" USING btree ("invoice_id");--> statement-breakpoint
ALTER TABLE "organisations" ADD CONSTRAINT "organisations_target_range" CHECK ("organisations"."target_arrival_minutes" is null or "organisations"."target_arrival_minutes" between 1 and 1440);--> statement-breakpoint
ALTER TABLE "tow_requests" ADD CONSTRAINT "tow_requests_price_not_negative" CHECK ("tow_requests"."price_cents" is null or "tow_requests"."price_cents" >= 0);--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_email_lower" CHECK ("users"."email" = lower("users"."email"));
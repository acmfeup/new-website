ALTER TABLE "users" DROP CONSTRAINT "users_valid_role";--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_valid_role" CHECK ("users"."role" IN ('member', 'event_editor', 'admin'));
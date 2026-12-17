ALTER TABLE "users" DROP CONSTRAINT "users_valid_role";--> statement-breakpoint
UPDATE "users" SET "role" = 'event_editor' WHERE "role" = 'editor';--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_valid_role" CHECK ("users"."role" IN ('member', 'event_editor', 'admin'));
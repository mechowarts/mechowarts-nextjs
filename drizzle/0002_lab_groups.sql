CREATE TYPE "public"."lab_group" AS ENUM('pending', 'first', 'second');--> statement-breakpoint
ALTER TABLE "calendar_changes" ADD COLUMN "lab_group" "lab_group";--> statement-breakpoint
ALTER TABLE "weekly_meetings" ADD COLUMN "lab_group" "lab_group";
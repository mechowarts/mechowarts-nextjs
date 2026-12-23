CREATE TYPE "public"."profile_visibility" AS ENUM('private', 'series', 'series_and_juniors', 'public');--> statement-breakpoint
CREATE TABLE "staff" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(160) NOT NULL,
	"role" varchar(120),
	"contact" varchar(160),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"version" integer DEFAULT 1 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "student_profile_fields" (
	"roll" varchar(7) NOT NULL,
	"field_key" text NOT NULL,
	"value" text,
	"visibility" "profile_visibility" NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "student_profile_fields_roll_field_key_pk" PRIMARY KEY("roll","field_key")
);

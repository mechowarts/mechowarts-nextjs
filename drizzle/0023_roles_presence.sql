CREATE TYPE "public"."student_role" AS ENUM('cr', 'cm');--> statement-breakpoint
CREATE TABLE "student_presence" (
	"roll" varchar(7) PRIMARY KEY NOT NULL,
	"seen_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "student_roles" (
	"roll" varchar(7) NOT NULL,
	"series_code" varchar(2) NOT NULL,
	"role" "student_role" NOT NULL,
	"assigned_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "student_roles_roll_series_code_role_pk" PRIMARY KEY("roll","series_code","role"),
	CONSTRAINT "student_roles_roll_format" CHECK ("student_roles"."roll" ~ '^[0-9]{2}08[0-9]{3}$')
);
--> statement-breakpoint
ALTER TABLE "student_roles" ADD CONSTRAINT "student_roles_series_code_series_code_fk" FOREIGN KEY ("series_code") REFERENCES "public"."series"("code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
-- Carry existing representatives over by the roll their account is linked to.
INSERT INTO "student_roles" ("roll", "series_code", "role", "assigned_by")
SELECT l."roll", r."series_code", 'cr', 'migration'
FROM "series_representatives" r
JOIN "student_data_links" l ON l."account_id" = r."clerk_user_id"
ON CONFLICT DO NOTHING;

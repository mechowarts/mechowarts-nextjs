CREATE TABLE "curriculum" (
	"code" varchar(24) PRIMARY KEY NOT NULL,
	"level" varchar(3) NOT NULL,
	"title" varchar(160) NOT NULL,
	"type" "course_type" NOT NULL,
	"elective" boolean DEFAULT false NOT NULL,
	"credits" numeric(4, 2) NOT NULL,
	"contact" varchar(80) NOT NULL,
	"syllabus" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"version" integer DEFAULT 1 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "teachers" (
	"name" varchar(160) PRIMARY KEY NOT NULL,
	"full_name" varchar(160),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"version" integer DEFAULT 1 NOT NULL
);
--> statement-breakpoint
ALTER TABLE "class_tests" DROP CONSTRAINT "class_tests_period_pair_check";--> statement-breakpoint
ALTER TABLE "weekly_meetings" DROP CONSTRAINT "weekly_meetings_first_period_check";--> statement-breakpoint
ALTER TABLE "weekly_meetings" DROP CONSTRAINT "weekly_meetings_period_count_check";--> statement-breakpoint
ALTER TABLE "class_tests" ADD COLUMN "planned_day" "schedule_day";--> statement-breakpoint
ALTER TABLE "courses" ADD COLUMN "credits" numeric(4, 2);--> statement-breakpoint
ALTER TABLE "courses" ADD COLUMN "contact" varchar(80);--> statement-breakpoint
ALTER TABLE "courses" ADD COLUMN "syllabus" text;--> statement-breakpoint
ALTER TABLE "weekly_meetings" ADD COLUMN "second_teacher_assignment_id" uuid;--> statement-breakpoint
ALTER TABLE "weekly_meetings" ADD COLUMN "switch_week" integer;--> statement-breakpoint
INSERT INTO "teachers" ("name") SELECT DISTINCT "teacher_name" FROM "teacher_assignments";
--> statement-breakpoint
ALTER TABLE "teacher_assignments" ADD CONSTRAINT "teacher_assignments_teacher_name_teachers_name_fk" FOREIGN KEY ("teacher_name") REFERENCES "public"."teachers"("name") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "weekly_meetings" ADD CONSTRAINT "weekly_meetings_second_teacher_fk" FOREIGN KEY ("course_id","second_teacher_assignment_id") REFERENCES "public"."teacher_assignments"("course_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "class_tests" ADD CONSTRAINT "class_tests_period_pair_check" CHECK (("class_tests"."period_start" is null and "class_tests"."period_count" is null) or ("class_tests"."period_start" is not null and "class_tests"."period_count" is not null and "class_tests"."period_start" between 1 and 9 and "class_tests"."period_count" between 1 and 9));--> statement-breakpoint
ALTER TABLE "weekly_meetings" ADD CONSTRAINT "weekly_meetings_switch_check" CHECK (("weekly_meetings"."second_teacher_assignment_id" is null and "weekly_meetings"."switch_week" is null) or
    ("weekly_meetings"."second_teacher_assignment_id" is not null and "weekly_meetings"."second_teacher_assignment_id" <> "weekly_meetings"."teacher_assignment_id"
    and ("weekly_meetings"."switch_week" is null or "weekly_meetings"."switch_week" between 2 and 14)));--> statement-breakpoint
ALTER TABLE "weekly_meetings" ADD CONSTRAINT "weekly_meetings_first_period_check" CHECK ("weekly_meetings"."first_period" between 1 and 9);--> statement-breakpoint
ALTER TABLE "weekly_meetings" ADD CONSTRAINT "weekly_meetings_period_count_check" CHECK ("weekly_meetings"."period_count" between 1 and 9);
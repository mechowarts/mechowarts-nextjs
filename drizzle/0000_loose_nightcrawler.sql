CREATE TYPE "public"."calendar_change_action" AS ENUM('add', 'remove');--> statement-breakpoint
CREATE TYPE "public"."class_test_state" AS ENUM('planned', 'confirmed', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."course_type" AS ENUM('theory', 'lab');--> statement-breakpoint
CREATE TYPE "public"."result_state" AS ENUM('score', 'absent');--> statement-breakpoint
CREATE TYPE "public"."schedule_day" AS ENUM('Sat', 'Sun', 'Mon', 'Tue', 'Wed');--> statement-breakpoint
CREATE TYPE "public"."semester_state" AS ENUM('draft', 'active', 'archived');--> statement-breakpoint
CREATE TABLE "calendar_changes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"semester_id" uuid NOT NULL,
	"target_date" date,
	"week_start_date" date,
	"action" "calendar_change_action" NOT NULL,
	"weekly_meeting_id" uuid,
	"course_id" uuid,
	"teacher_assignment_id" uuid,
	"day" "schedule_day",
	"first_period" integer,
	"period_count" integer,
	"room" varchar(80),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "calendar_changes_one_target_check" CHECK (("calendar_changes"."target_date" is not null and "calendar_changes"."week_start_date" is null) or ("calendar_changes"."target_date" is null and "calendar_changes"."week_start_date" is not null)),
	CONSTRAINT "calendar_changes_action_shape_check" CHECK (("calendar_changes"."action" = 'remove' and "calendar_changes"."weekly_meeting_id" is not null) or ("calendar_changes"."action" = 'add' and "calendar_changes"."weekly_meeting_id" is null and "calendar_changes"."course_id" is not null and "calendar_changes"."teacher_assignment_id" is not null and "calendar_changes"."day" is not null and "calendar_changes"."first_period" is not null and "calendar_changes"."period_count" is not null and "calendar_changes"."room" is not null))
);
--> statement-breakpoint
CREATE TABLE "class_tests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"course_id" uuid NOT NULL,
	"teacher_assignment_id" uuid NOT NULL,
	"slot_number" integer NOT NULL,
	"planned_week" integer,
	"confirmed_date" date,
	"period_start" integer,
	"period_count" integer,
	"custom_start_time" time,
	"custom_end_time" time,
	"room" varchar(80),
	"topics" text,
	"state" "class_test_state" DEFAULT 'planned' NOT NULL,
	"cancellation_notice" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "class_tests_teacher_slot_unique" UNIQUE("teacher_assignment_id","slot_number"),
	CONSTRAINT "class_tests_slot_number_check" CHECK ("class_tests"."slot_number" > 0),
	CONSTRAINT "class_tests_planned_week_check" CHECK ("class_tests"."planned_week" is null or "class_tests"."planned_week" > 0),
	CONSTRAINT "class_tests_period_pair_check" CHECK (("class_tests"."period_start" is null and "class_tests"."period_count" is null) or ("class_tests"."period_start" is not null and "class_tests"."period_count" is not null and "class_tests"."period_start" between 1 and 8 and "class_tests"."period_count" between 1 and 8)),
	CONSTRAINT "class_tests_custom_time_pair_check" CHECK (("class_tests"."custom_start_time" is null and "class_tests"."custom_end_time" is null) or ("class_tests"."custom_start_time" is not null and "class_tests"."custom_end_time" is not null and "class_tests"."custom_end_time" > "class_tests"."custom_start_time")),
	CONSTRAINT "class_tests_confirmed_schedule_check" CHECK ("class_tests"."state" <> 'confirmed' or ("class_tests"."confirmed_date" is not null and (("class_tests"."period_start" is not null and "class_tests"."period_count" is not null and "class_tests"."custom_start_time" is null and "class_tests"."custom_end_time" is null) or ("class_tests"."period_start" is null and "class_tests"."period_count" is null and "class_tests"."custom_start_time" is not null and "class_tests"."custom_end_time" is not null))))
);
--> statement-breakpoint
CREATE TABLE "courses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"semester_id" uuid NOT NULL,
	"code" varchar(24) NOT NULL,
	"title" varchar(160) NOT NULL,
	"type" "course_type" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "courses_semester_code_unique" UNIQUE("semester_id","code")
);
--> statement-breakpoint
CREATE TABLE "final_exams" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"course_id" uuid NOT NULL,
	"exam_date" date NOT NULL,
	"start_time" time NOT NULL,
	"end_time" time NOT NULL,
	"room" varchar(80),
	"syllabus" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "final_exams_course_unique" UNIQUE("course_id"),
	CONSTRAINT "final_exams_time_range_check" CHECK ("final_exams"."end_time" > "final_exams"."start_time")
);
--> statement-breakpoint
CREATE TABLE "private_results" (
	"clerk_user_id" text NOT NULL,
	"class_test_id" uuid NOT NULL,
	"state" "result_state" NOT NULL,
	"score" numeric(4, 2),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "private_results_clerk_user_id_class_test_id_pk" PRIMARY KEY("clerk_user_id","class_test_id"),
	CONSTRAINT "private_results_score_range_check" CHECK (("private_results"."state" = 'score' and "private_results"."score" is not null and "private_results"."score" between 0 and 20) or ("private_results"."state" = 'absent' and "private_results"."score" is null)),
	CONSTRAINT "private_results_two_decimal_places_check" CHECK ("private_results"."score" is null or "private_results"."score" = round("private_results"."score", 2))
);
--> statement-breakpoint
CREATE TABLE "semesters" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"series_code" varchar(2) NOT NULL,
	"level" varchar(3) NOT NULL,
	"academic_session" varchar(9) NOT NULL,
	"first_teaching_date" date NOT NULL,
	"target_teaching_weeks" integer NOT NULL,
	"state" "semester_state" DEFAULT 'draft' NOT NULL,
	"routine_published_at" timestamp with time zone,
	"tests_published_at" timestamp with time zone,
	"finals_published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "semesters_series_level_session_unique" UNIQUE("series_code","level","academic_session"),
	CONSTRAINT "semesters_target_weeks_check" CHECK ("semesters"."target_teaching_weeks" in (13, 14))
);
--> statement-breakpoint
CREATE TABLE "series" (
	"code" varchar(2) PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "series_code_two_digits" CHECK ("series"."code" ~ '^[0-9]{2}$')
);
--> statement-breakpoint
CREATE TABLE "series_representatives" (
	"series_code" varchar(2) NOT NULL,
	"clerk_user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "series_representatives_series_code_clerk_user_id_pk" PRIMARY KEY("series_code","clerk_user_id")
);
--> statement-breakpoint
CREATE TABLE "teacher_assignments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"course_id" uuid NOT NULL,
	"teacher_name" varchar(160) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "teacher_assignments_course_id_id_unique" UNIQUE("course_id","id"),
	CONSTRAINT "teacher_assignments_course_teacher_unique" UNIQUE("course_id","teacher_name")
);
--> statement-breakpoint
CREATE TABLE "weekly_meetings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"course_id" uuid NOT NULL,
	"teacher_assignment_id" uuid NOT NULL,
	"day" "schedule_day" NOT NULL,
	"first_period" integer NOT NULL,
	"period_count" integer NOT NULL,
	"room" varchar(80) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "weekly_meetings_first_period_check" CHECK ("weekly_meetings"."first_period" between 1 and 8),
	CONSTRAINT "weekly_meetings_period_count_check" CHECK ("weekly_meetings"."period_count" between 1 and 8)
);
--> statement-breakpoint
ALTER TABLE "calendar_changes" ADD CONSTRAINT "calendar_changes_semester_id_semesters_id_fk" FOREIGN KEY ("semester_id") REFERENCES "public"."semesters"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "calendar_changes" ADD CONSTRAINT "calendar_changes_weekly_meeting_id_weekly_meetings_id_fk" FOREIGN KEY ("weekly_meeting_id") REFERENCES "public"."weekly_meetings"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "calendar_changes" ADD CONSTRAINT "calendar_changes_course_teacher_fk" FOREIGN KEY ("course_id","teacher_assignment_id") REFERENCES "public"."teacher_assignments"("course_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "class_tests" ADD CONSTRAINT "class_tests_course_teacher_fk" FOREIGN KEY ("course_id","teacher_assignment_id") REFERENCES "public"."teacher_assignments"("course_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "courses" ADD CONSTRAINT "courses_semester_id_semesters_id_fk" FOREIGN KEY ("semester_id") REFERENCES "public"."semesters"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "final_exams" ADD CONSTRAINT "final_exams_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "private_results" ADD CONSTRAINT "private_results_class_test_id_class_tests_id_fk" FOREIGN KEY ("class_test_id") REFERENCES "public"."class_tests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "semesters" ADD CONSTRAINT "semesters_series_code_series_code_fk" FOREIGN KEY ("series_code") REFERENCES "public"."series"("code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "series_representatives" ADD CONSTRAINT "series_representatives_series_code_series_code_fk" FOREIGN KEY ("series_code") REFERENCES "public"."series"("code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "teacher_assignments" ADD CONSTRAINT "teacher_assignments_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "weekly_meetings" ADD CONSTRAINT "weekly_meetings_course_teacher_fk" FOREIGN KEY ("course_id","teacher_assignment_id") REFERENCES "public"."teacher_assignments"("course_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "calendar_changes_semester_date_idx" ON "calendar_changes" USING btree ("semester_id","target_date");--> statement-breakpoint
CREATE INDEX "class_tests_course_id_idx" ON "class_tests" USING btree ("course_id");--> statement-breakpoint
CREATE INDEX "courses_semester_id_idx" ON "courses" USING btree ("semester_id");--> statement-breakpoint
CREATE INDEX "final_exams_exam_date_idx" ON "final_exams" USING btree ("exam_date");--> statement-breakpoint
CREATE INDEX "private_results_class_test_id_idx" ON "private_results" USING btree ("class_test_id");--> statement-breakpoint
CREATE UNIQUE INDEX "semesters_one_active_per_series" ON "semesters" USING btree ("series_code") WHERE "semesters"."state" = 'active';--> statement-breakpoint
CREATE INDEX "semesters_series_state_idx" ON "semesters" USING btree ("series_code","state");--> statement-breakpoint
CREATE INDEX "series_representatives_clerk_user_id_idx" ON "series_representatives" USING btree ("clerk_user_id");--> statement-breakpoint
CREATE INDEX "teacher_assignments_course_id_idx" ON "teacher_assignments" USING btree ("course_id");--> statement-breakpoint
CREATE INDEX "weekly_meetings_day_period_idx" ON "weekly_meetings" USING btree ("day","first_period");--> statement-breakpoint
INSERT INTO "series" ("code") VALUES ('20'), ('21'), ('22'), ('23'), ('24'), ('25') ON CONFLICT ("code") DO NOTHING;

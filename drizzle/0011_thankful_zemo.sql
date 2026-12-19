CREATE TABLE "lecture_slides" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"course_id" uuid NOT NULL,
	"teacher_assignment_id" uuid NOT NULL,
	"title" varchar(160) NOT NULL,
	"drive_url" text NOT NULL,
	"topic_keys" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"version" integer DEFAULT 1 NOT NULL
);
--> statement-breakpoint
ALTER TABLE "class_tests" ADD COLUMN "topic_keys" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "class_tests" ADD COLUMN "slide_count" integer;--> statement-breakpoint
ALTER TABLE "lecture_slides" ADD CONSTRAINT "lecture_slides_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lecture_slides" ADD CONSTRAINT "lecture_slides_teacher_assignment_id_teacher_assignments_id_fk" FOREIGN KEY ("teacher_assignment_id") REFERENCES "public"."teacher_assignments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "lecture_slides_course_id_idx" ON "lecture_slides" USING btree ("course_id");--> statement-breakpoint
CREATE INDEX "lecture_slides_teacher_id_idx" ON "lecture_slides" USING btree ("teacher_assignment_id");--> statement-breakpoint
CREATE INDEX "lecture_slides_course_sort_idx" ON "lecture_slides" USING btree ("course_id","sort_order");--> statement-breakpoint
ALTER TABLE "class_tests" ADD CONSTRAINT "class_tests_slide_count_check" CHECK ("class_tests"."slide_count" is null or "class_tests"."slide_count" between 0 and 999);
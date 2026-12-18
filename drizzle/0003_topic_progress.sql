CREATE TABLE "topic_progress" (
	"course_id" uuid NOT NULL,
	"topic_key" varchar(80) NOT NULL,
	"teacher_id" uuid,
	"status" text DEFAULT 'Not started' NOT NULL,
	CONSTRAINT "topic_progress_course_id_topic_key_pk" PRIMARY KEY("course_id","topic_key")
);
--> statement-breakpoint
ALTER TABLE "topic_progress" ADD CONSTRAINT "topic_progress_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "topic_progress" ADD CONSTRAINT "topic_progress_teacher_id_teacher_assignments_id_fk" FOREIGN KEY ("teacher_id") REFERENCES "public"."teacher_assignments"("id") ON DELETE set null ON UPDATE no action;
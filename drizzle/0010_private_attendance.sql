CREATE TABLE "private_attendance" (
	"user_id" text NOT NULL,
	"course_id" uuid NOT NULL,
	"occurrence" text NOT NULL,
	"present" boolean NOT NULL,
	CONSTRAINT "private_attendance_user_id_course_id_occurrence_pk" PRIMARY KEY("user_id","course_id","occurrence")
);
--> statement-breakpoint
ALTER TABLE "private_attendance" ADD CONSTRAINT "private_attendance_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
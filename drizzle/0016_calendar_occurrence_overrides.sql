ALTER TABLE "calendar_changes" ADD COLUMN "original_date" date;--> statement-breakpoint
ALTER TABLE "calendar_changes" ADD COLUMN "replaces_meeting_id" uuid;--> statement-breakpoint
ALTER TABLE "calendar_changes" ADD COLUMN "second_teacher_assignment_id" uuid;--> statement-breakpoint
ALTER TABLE "calendar_changes" ADD CONSTRAINT "calendar_changes_replaces_meeting_id_weekly_meetings_id_fk" FOREIGN KEY ("replaces_meeting_id") REFERENCES "public"."weekly_meetings"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "calendar_changes" ADD CONSTRAINT "calendar_changes_second_teacher_assignment_id_teacher_assignments_id_fk" FOREIGN KEY ("second_teacher_assignment_id") REFERENCES "public"."teacher_assignments"("id") ON DELETE no action ON UPDATE no action;
CREATE TABLE "private_slide_progress" (
	"user_id" text NOT NULL,
	"slide_id" uuid NOT NULL,
	"status" text NOT NULL,
	CONSTRAINT "private_slide_progress_user_id_slide_id_pk" PRIMARY KEY("user_id","slide_id"),
	CONSTRAINT "private_slide_progress_status_check" CHECK ("private_slide_progress"."status" in ('In progress','Done'))
);
--> statement-breakpoint
ALTER TABLE "topic_progress" ALTER COLUMN "status" SET DEFAULT 'Planned';--> statement-breakpoint
UPDATE "topic_progress" SET "status" = 'Planned' WHERE "status" = 'Not started';--> statement-breakpoint
ALTER TABLE "lecture_slides" ADD COLUMN "taught_topic_keys" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "lecture_slides" ADD COLUMN "taught_without_topics" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "private_slide_progress" ADD CONSTRAINT "private_slide_progress_slide_id_lecture_slides_id_fk" FOREIGN KEY ("slide_id") REFERENCES "public"."lecture_slides"("id") ON DELETE cascade ON UPDATE no action;

CREATE TABLE "chat_groups" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(64) NOT NULL,
	"creator" varchar(7) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chat_members" (
	"group_id" uuid NOT NULL,
	"roll" varchar(7) NOT NULL,
	CONSTRAINT "chat_members_roll_group_id_pk" PRIMARY KEY("roll","group_id")
);
--> statement-breakpoint
CREATE TABLE "focus_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"roll" varchar(7) NOT NULL,
	"course_id" uuid,
	"minutes" integer NOT NULL,
	"ends_at" timestamp with time zone,
	"paused_ms" integer,
	CONSTRAINT "focus_duration" CHECK ("focus_sessions"."minutes" in (15,25,50) and (("focus_sessions"."ends_at" is null) <> ("focus_sessions"."paused_ms" is null)))
);
--> statement-breakpoint
ALTER TABLE "chat_messages" DROP CONSTRAINT "chat_destination";--> statement-breakpoint
ALTER TABLE "chat_messages" ADD COLUMN "group_id" uuid;--> statement-breakpoint
ALTER TABLE "chat_members" ADD CONSTRAINT "chat_members_group_id_chat_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."chat_groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "focus_sessions" ADD CONSTRAINT "focus_sessions_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "focus_student" ON "focus_sessions" USING btree ("roll","ends_at");--> statement-breakpoint
CREATE INDEX "focus_end" ON "focus_sessions" USING btree ("ends_at");--> statement-breakpoint
ALTER TABLE "chat_messages" ADD CONSTRAINT "chat_messages_group_id_chat_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."chat_groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "chat_group_messages" ON "chat_messages" USING btree ("group_id","id");--> statement-breakpoint
ALTER TABLE "chat_messages" ADD CONSTRAINT "chat_destination" CHECK (num_nonnulls("chat_messages"."recipient","chat_messages"."series_code","chat_messages"."group_id")=1 and ("chat_messages"."series_code" is null or "chat_messages"."series_code"=left("chat_messages"."sender",2)) and "chat_messages"."sender" is distinct from "chat_messages"."recipient");
CREATE TYPE "public"."question_state" AS ENUM('draft', 'checked', 'retired');--> statement-breakpoint
CREATE TABLE "question_seen" (
	"question_id" uuid NOT NULL,
	"roll" varchar(7) NOT NULL,
	"seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "question_seen_question_id_roll_pk" PRIMARY KEY("question_id","roll")
);
--> statement-breakpoint
CREATE TABLE "questions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"course_code" varchar(24) NOT NULL,
	"topic_key" text,
	"kind" text NOT NULL,
	"body" text NOT NULL,
	"choices" jsonb,
	"answer_index" integer,
	"answer_value" double precision,
	"tolerance_percent" double precision,
	"unit" varchar(20),
	"explanation" text NOT NULL,
	"asked_in" integer[] NOT NULL,
	"state" "question_state" DEFAULT 'draft' NOT NULL,
	"written_by" varchar(7) NOT NULL,
	"checked_by" varchar(7),
	"checked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "question_answer" CHECK (case "questions"."kind"
        when 'choice' then "questions"."answer_value" is null and coalesce(jsonb_array_length("questions"."choices") = 4 and "questions"."answer_index" between 0 and 3, false)
        when 'number' then "questions"."choices" is null and "questions"."answer_index" is null and coalesce("questions"."answer_value" is not null and "questions"."tolerance_percent" between 0 and 20, false)
        else false end),
	CONSTRAINT "question_checked" CHECK (("questions"."state" <> 'checked') or ("questions"."checked_by" is not null and "questions"."checked_at" is not null))
);
--> statement-breakpoint
ALTER TABLE "question_seen" ADD CONSTRAINT "question_seen_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "questions" ADD CONSTRAINT "questions_course_code_curriculum_code_fk" FOREIGN KEY ("course_code") REFERENCES "public"."curriculum"("code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "question_course_state" ON "questions" USING btree ("course_code","state");--> statement-breakpoint
CREATE UNIQUE INDEX "question_once" ON "questions" USING btree ("course_code",md5("body"));
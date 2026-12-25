CREATE TABLE "mock_tests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"roll" varchar(7) NOT NULL,
	"course_code" varchar(24) NOT NULL,
	"title" varchar(120) NOT NULL,
	"items" jsonb NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	"finished_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "question_figures" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"hash" varchar(64) NOT NULL,
	"type" text NOT NULL,
	"data" "bytea" NOT NULL,
	"added_by" varchar(7),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "question_figures_hash_unique" UNIQUE("hash")
);
--> statement-breakpoint
CREATE TABLE "question_fixes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"question_id" uuid NOT NULL,
	"roll" varchar(7) NOT NULL,
	"version" integer NOT NULL,
	"before" jsonb NOT NULL,
	"note" varchar(500),
	"earns" boolean NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"undone_by" varchar(7),
	"undone_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "question_reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"question_id" uuid NOT NULL,
	"roll" varchar(7) NOT NULL,
	"reason" text NOT NULL,
	"note" varchar(500) NOT NULL,
	"state" text DEFAULT 'open' NOT NULL,
	"fix_id" uuid,
	"closed_by" varchar(7),
	"closed_at" timestamp with time zone,
	"reply" varchar(500),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "question_report_closed" CHECK (("question_reports"."state" = 'open') = ("question_reports"."closed_at" is null) and ("question_reports"."state" = 'fixed') = ("question_reports"."fix_id" is not null))
);
--> statement-breakpoint
CREATE TABLE "question_tries" (
	"question_id" uuid NOT NULL,
	"roll" varchar(7) NOT NULL,
	"right" boolean NOT NULL,
	"tried_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "question_tries_roll_question_id_pk" PRIMARY KEY("roll","question_id")
);
--> statement-breakpoint
DROP VIEW "public"."xp_daily";--> statement-breakpoint
ALTER TABLE "questions" DROP CONSTRAINT "question_answer";--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "papers" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "marks" double precision;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "figures" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "mock_tests" ADD CONSTRAINT "mock_tests_course_code_curriculum_code_fk" FOREIGN KEY ("course_code") REFERENCES "public"."curriculum"("code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question_fixes" ADD CONSTRAINT "question_fixes_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question_reports" ADD CONSTRAINT "question_reports_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question_reports" ADD CONSTRAINT "question_reports_fix_id_question_fixes_id_fk" FOREIGN KEY ("fix_id") REFERENCES "public"."question_fixes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question_tries" ADD CONSTRAINT "question_tries_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "mock_test_roll" ON "mock_tests" USING btree ("roll","started_at");--> statement-breakpoint
CREATE INDEX "question_fix_roll" ON "question_fixes" USING btree ("roll");--> statement-breakpoint
CREATE INDEX "question_fix_question" ON "question_fixes" USING btree ("question_id");--> statement-breakpoint
CREATE UNIQUE INDEX "question_report_open" ON "question_reports" USING btree ("question_id","roll") WHERE "question_reports"."state" = 'open';--> statement-breakpoint
CREATE INDEX "question_report_roll" ON "question_reports" USING btree ("roll");--> statement-breakpoint
ALTER TABLE "questions" ADD CONSTRAINT "question_answer" CHECK (case "questions"."kind"
        when 'choice' then "questions"."answer_value" is null and coalesce(jsonb_array_length("questions"."choices") = 4 and "questions"."answer_index" between 0 and 3, false)
        when 'number' then "questions"."choices" is null and "questions"."answer_index" is null and coalesce("questions"."answer_value" is not null and "questions"."tolerance_percent" between 0 and 20, false)
        when 'written' then "questions"."choices" is null and "questions"."answer_index" is null and "questions"."answer_value" is null
        else false end);--> statement-breakpoint
CREATE VIEW "public"."xp_daily" AS (
  with days as not materialized (
    select roll, (ends_at at time zone 'Asia/Dhaka')::date as day, sum(minutes)::int as minutes
    from focus_sessions where ends_at <= now() group by 1, 2
  )
  select roll, day, 'focus' as source, least(120, minutes) as amount from days
  union all
  select roll, day, 'steady', 50 from (
    select roll, day, row_number() over (
      partition by roll, day - (extract(dow from day)::int + 1) % 7 order by day
    ) as nth from days
  ) numbered where nth = 4
  union all
  select roll, earned_on, 'topic', 10 * count(*)::int from topic_xp group by 1, 2
  union all
  select roll, earned_on, 'cgpa', xp from semester_results where xp > 0
  union all
  select r.roll, (r.closed_at at time zone 'Asia/Dhaka')::date, 'report', least(75, 15 * count(*)::int)
  from question_reports r join question_fixes f on f.id = r.fix_id
  where f.undone_at is null and f.roll <> r.roll group by 1, 2
  union all
  select roll, (created_at at time zone 'Asia/Dhaka')::date, 'fix', least(150, 30 * count(*)::int)
  from question_fixes where earns and undone_at is null group by 1, 2);
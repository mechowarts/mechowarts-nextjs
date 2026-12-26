CREATE TABLE "championship_entries" (
	"championship_id" uuid NOT NULL,
	"roll" varchar(7) NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	"submitted_at" timestamp with time zone,
	"answers" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"marks" integer,
	"place" integer,
	"xp" integer,
	CONSTRAINT "championship_entries_championship_id_roll_pk" PRIMARY KEY("championship_id","roll"),
	CONSTRAINT "championship_entry_marked" CHECK (("championship_entries"."marks" is null) = ("championship_entries"."xp" is null) and ("championship_entries"."place" is null or "championship_entries"."marks" is not null) and coalesce("championship_entries"."xp", 0) >= 0)
);
--> statement-breakpoint
CREATE TABLE "championship_questions" (
	"championship_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"question_id" uuid NOT NULL,
	"version" integer,
	"everyone_right" boolean DEFAULT false NOT NULL,
	CONSTRAINT "championship_questions_championship_id_position_pk" PRIMARY KEY("championship_id","position"),
	CONSTRAINT "championship_question_once" UNIQUE("championship_id","question_id")
);
--> statement-breakpoint
CREATE TABLE "championships" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"series_code" varchar(2) NOT NULL,
	"level" varchar(3) NOT NULL,
	"day" date NOT NULL,
	"opens_at" timestamp with time zone NOT NULL,
	"closes_at" timestamp with time zone NOT NULL,
	"covers" jsonb NOT NULL,
	"settled_at" timestamp with time zone,
	CONSTRAINT "championship_once" UNIQUE("series_code","day"),
	CONSTRAINT "championship_times" CHECK ("championships"."closes_at" > "championships"."opens_at")
);
--> statement-breakpoint
CREATE TABLE "lesson_reviews" (
	"roll" varchar(7) NOT NULL,
	"lesson" varchar(80) NOT NULL,
	"round" integer NOT NULL,
	"done_on" date DEFAULT ((now() at time zone 'Asia/Dhaka')::date) NOT NULL,
	CONSTRAINT "lesson_reviews_roll_lesson_round_pk" PRIMARY KEY("roll","lesson","round"),
	CONSTRAINT "lesson_review_round" CHECK ("lesson_reviews"."round" between 1 and 3)
);
--> statement-breakpoint
CREATE TABLE "student_badges" (
	"roll" varchar(7) NOT NULL,
	"badge" varchar(30) NOT NULL,
	"earned_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "student_badges_roll_badge_pk" PRIMARY KEY("roll","badge")
);
--> statement-breakpoint
DROP VIEW "public"."xp_daily";--> statement-breakpoint
ALTER TABLE "championship_entries" ADD CONSTRAINT "championship_entries_championship_id_championships_id_fk" FOREIGN KEY ("championship_id") REFERENCES "public"."championships"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "championship_questions" ADD CONSTRAINT "championship_questions_championship_id_championships_id_fk" FOREIGN KEY ("championship_id") REFERENCES "public"."championships"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "championship_questions" ADD CONSTRAINT "championship_questions_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "championships" ADD CONSTRAINT "championships_series_code_series_code_fk" FOREIGN KEY ("series_code") REFERENCES "public"."series"("code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "championship_entry_roll" ON "championship_entries" USING btree ("roll");--> statement-breakpoint
CREATE INDEX "championship_question" ON "championship_questions" USING btree ("question_id");--> statement-breakpoint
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
  select roll, earned_on, 'lesson', sum(case step when 'watch' then 10 else 20 end)::int
  from lesson_steps group by 1, 2
  union all
  select roll, done_on, 'lesson', 5 * count(*)::int from lesson_reviews group by 1, 2
  union all
  select e.roll, c.day, 'championship', e.xp
  from championship_entries e join championships c on c.id = e.championship_id
  where e.xp > 0
  union all
  select roll, earned_on, 'cgpa', xp from semester_results where xp > 0
  union all
  select r.roll, (r.closed_at at time zone 'Asia/Dhaka')::date, 'report', least(75, 15 * count(*)::int)
  from question_reports r join question_fixes f on f.id = r.fix_id
  where f.undone_at is null and f.roll <> r.roll group by 1, 2
  union all
  select roll, (created_at at time zone 'Asia/Dhaka')::date, 'fix', least(150, 30 * count(*)::int)
  from question_fixes where earns and undone_at is null group by 1, 2);
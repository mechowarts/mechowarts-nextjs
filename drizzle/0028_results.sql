CREATE TABLE "semester_results" (
	"roll" varchar(7) NOT NULL,
	"level" varchar(3) NOT NULL,
	"grades" jsonb NOT NULL,
	"xp" integer DEFAULT 0 NOT NULL,
	"earned_on" date,
	CONSTRAINT "semester_results_roll_level_pk" PRIMARY KEY("roll","level"),
	CONSTRAINT "semester_results_xp" CHECK ("semester_results"."xp" >= 0 and ("semester_results"."xp" > 0) = ("semester_results"."earned_on" is not null))
);
--> statement-breakpoint
DROP VIEW "public"."xp_daily";--> statement-breakpoint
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
  select roll, earned_on, 'cgpa', xp from semester_results where xp > 0);
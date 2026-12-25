CREATE TABLE "topic_xp" (
	"roll" varchar(7) NOT NULL,
	"course_id" uuid NOT NULL,
	"topic_key" text NOT NULL,
	"earned_on" date DEFAULT ((now() at time zone 'Asia/Dhaka')::date) NOT NULL,
	CONSTRAINT "topic_xp_roll_course_id_topic_key_pk" PRIMARY KEY("roll","course_id","topic_key")
);
--> statement-breakpoint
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
  select roll, earned_on, 'topic', 10 * count(*)::int from topic_xp group by 1, 2);
--> statement-breakpoint
-- Topics learned before today earn their XP once.
INSERT INTO "topic_xp" ("roll", "course_id", "topic_key")
SELECT substr(user_id, 9), course_id, topic_key FROM private_topic_progress
WHERE status = 'Learned' AND user_id ~ '^student:[0-9]{7}$'
ON CONFLICT DO NOTHING;

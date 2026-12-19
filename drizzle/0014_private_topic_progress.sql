CREATE TABLE "private_topic_progress" (
	"user_id" text NOT NULL,
	"course_id" uuid NOT NULL,
	"topic_key" text NOT NULL,
	"status" text NOT NULL,
	CONSTRAINT "private_topic_progress_user_id_course_id_topic_key_pk" PRIMARY KEY("user_id","course_id","topic_key"),
	CONSTRAINT "private_topic_progress_status_check" CHECK ("private_topic_progress"."status" in ('Studying','Learned'))
);
--> statement-breakpoint
ALTER TABLE "private_topic_progress" ADD CONSTRAINT "private_topic_progress_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
INSERT INTO private_topic_progress (user_id, course_id, topic_key, status)
SELECT p.user_id, s.course_id, t.topic_key,
       CASE WHEN bool_or(p.status = 'Done') THEN 'Learned' ELSE 'Studying' END
FROM private_slide_progress p
JOIN lecture_slides s ON s.id = p.slide_id
CROSS JOIN LATERAL jsonb_array_elements_text(s.topic_keys) AS t(topic_key)
GROUP BY p.user_id, s.course_id, t.topic_key;

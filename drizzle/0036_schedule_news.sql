CREATE TABLE "bell_news" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"semester_id" uuid,
	"roll" varchar(7),
	"subject" varchar(120) NOT NULL,
	"title" text NOT NULL,
	"body" text NOT NULL,
	"href" text NOT NULL,
	"lab_group" "lab_group",
	"last_day" date,
	"was" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "bell_news_for" CHECK (num_nonnulls("bell_news"."semester_id", "bell_news"."roll") = 1)
);
--> statement-breakpoint
ALTER TABLE "bell_news" ADD CONSTRAINT "bell_news_semester_id_semesters_id_fk" FOREIGN KEY ("semester_id") REFERENCES "public"."semesters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "bell_news_semester" ON "bell_news" USING btree ("semester_id","created_at");--> statement-breakpoint
CREATE INDEX "bell_news_roll" ON "bell_news" USING btree ("roll");
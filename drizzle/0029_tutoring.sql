CREATE TABLE "bid_entries" (
	"roll" varchar(7) NOT NULL,
	"reason" text NOT NULL,
	"ref" text NOT NULL,
	"amount" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "bid_entries_roll_reason_ref_pk" PRIMARY KEY("roll","reason","ref"),
	CONSTRAINT "bid_entry_sign" CHECK ("bid_entries"."reason" in ('verified','bought','plan','bid','returned') and "bid_entries"."amount" <> 0 and ("bid_entries"."reason" = 'bid') = ("bid_entries"."amount" < 0))
);
--> statement-breakpoint
CREATE TABLE "tutor_bids" (
	"request_id" uuid NOT NULL,
	"roll" varchar(7) NOT NULL,
	"price" integer NOT NULL,
	"minutes" integer NOT NULL,
	"message" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "tutor_bids_request_id_roll_pk" PRIMARY KEY("request_id","roll"),
	CONSTRAINT "tutor_bid_price" CHECK ("tutor_bids"."price" between 50 and 5000),
	CONSTRAINT "tutor_bid_minutes" CHECK ("tutor_bids"."minutes" between 30 and 180)
);
--> statement-breakpoint
CREATE TABLE "tutor_lessons" (
	"request_id" uuid PRIMARY KEY NOT NULL,
	"student" varchar(7) NOT NULL,
	"tutor" varchar(7) NOT NULL,
	"price" integer NOT NULL,
	"minutes" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "tutor_lesson_two_people" CHECK ("tutor_lessons"."student" <> "tutor_lessons"."tutor")
);
--> statement-breakpoint
CREATE TABLE "tutor_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"roll" varchar(7) NOT NULL,
	"course_code" varchar(24) NOT NULL,
	"topics" text[] NOT NULL,
	"body" text NOT NULL,
	"requirements" text,
	"budget" integer,
	"place" text NOT NULL,
	"until" date NOT NULL,
	"state" text DEFAULT 'open' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "tutor_request_state" CHECK ("tutor_requests"."state" in ('open','chosen','closed')),
	CONSTRAINT "tutor_request_place" CHECK ("tutor_requests"."place" in ('online','person','either')),
	CONSTRAINT "tutor_request_budget" CHECK ("tutor_requests"."budget" between 50 and 5000)
);
--> statement-breakpoint
ALTER TABLE "tutor_bids" ADD CONSTRAINT "tutor_bids_request_id_tutor_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."tutor_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tutor_lessons" ADD CONSTRAINT "tutor_lessons_request_id_tutor_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."tutor_requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tutor_requests" ADD CONSTRAINT "tutor_requests_course_code_curriculum_code_fk" FOREIGN KEY ("course_code") REFERENCES "public"."curriculum"("code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "tutor_bid_tutor" ON "tutor_bids" USING btree ("roll");--> statement-breakpoint
CREATE INDEX "tutor_lesson_student" ON "tutor_lessons" USING btree ("student");--> statement-breakpoint
CREATE INDEX "tutor_lesson_tutor" ON "tutor_lessons" USING btree ("tutor");--> statement-breakpoint
CREATE INDEX "tutor_request_wall" ON "tutor_requests" USING btree ("state","until");--> statement-breakpoint
CREATE INDEX "tutor_request_writer" ON "tutor_requests" USING btree ("roll");
CREATE TABLE "note_links" (
	"note_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"slide_id" uuid,
	"book_id" uuid,
	"title" varchar(160),
	"url" text,
	CONSTRAINT "note_links_note_id_position_pk" PRIMARY KEY("note_id","position"),
	CONSTRAINT "note_link_one" CHECK (num_nonnulls("note_links"."slide_id", "note_links"."book_id", "note_links"."url") = 1 and ("note_links"."url" is null) = ("note_links"."title" is null))
);
--> statement-breakpoint
CREATE TABLE "note_pages" (
	"note_id" uuid NOT NULL,
	"page" integer NOT NULL,
	"width" integer NOT NULL,
	"height" integer NOT NULL,
	"bytes" integer NOT NULL,
	"data" "bytea" NOT NULL,
	CONSTRAINT "note_pages_note_id_page_pk" PRIMARY KEY("note_id","page"),
	CONSTRAINT "note_page_number" CHECK ("note_pages"."page" between 1 and 100)
);
--> statement-breakpoint
CREATE TABLE "note_purchases" (
	"note_id" uuid NOT NULL,
	"roll" varchar(7) NOT NULL,
	"price" integer NOT NULL,
	"reference" varchar(12) NOT NULL,
	"state" text DEFAULT 'waiting' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"decided_at" timestamp with time zone,
	CONSTRAINT "note_purchases_note_id_roll_pk" PRIMARY KEY("note_id","roll"),
	CONSTRAINT "note_purchase_state" CHECK ("note_purchases"."state" in ('waiting','paid','refused') and ("note_purchases"."state" = 'waiting') = ("note_purchases"."decided_at" is null))
);
--> statement-breakpoint
CREATE TABLE "notes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"roll" varchar(7) NOT NULL,
	"course_code" varchar(24) NOT NULL,
	"title" varchar(120) NOT NULL,
	"topics" text[] NOT NULL,
	"about" text,
	"drive_url" text,
	"price" integer,
	"pay_to" varchar(11),
	"state" text DEFAULT 'draft' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "note_state" CHECK ("notes"."state" in ('draft','published','archived')),
	CONSTRAINT "note_free_or_paid" CHECK (("notes"."drive_url" is not null and "notes"."price" is null and "notes"."pay_to" is null) or ("notes"."drive_url" is null and "notes"."price" is not null and "notes"."pay_to" is not null)),
	CONSTRAINT "note_price" CHECK ("notes"."price" between 10 and 2000)
);
--> statement-breakpoint
ALTER TABLE "note_links" ADD CONSTRAINT "note_links_note_id_notes_id_fk" FOREIGN KEY ("note_id") REFERENCES "public"."notes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "note_links" ADD CONSTRAINT "note_links_slide_id_lecture_slides_id_fk" FOREIGN KEY ("slide_id") REFERENCES "public"."lecture_slides"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "note_links" ADD CONSTRAINT "note_links_book_id_course_books_id_fk" FOREIGN KEY ("book_id") REFERENCES "public"."course_books"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "note_pages" ADD CONSTRAINT "note_pages_note_id_notes_id_fk" FOREIGN KEY ("note_id") REFERENCES "public"."notes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "note_purchases" ADD CONSTRAINT "note_purchases_note_id_notes_id_fk" FOREIGN KEY ("note_id") REFERENCES "public"."notes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notes" ADD CONSTRAINT "notes_course_code_curriculum_code_fk" FOREIGN KEY ("course_code") REFERENCES "public"."curriculum"("code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "note_link_slide" ON "note_links" USING btree ("slide_id");--> statement-breakpoint
CREATE INDEX "note_link_book" ON "note_links" USING btree ("book_id");--> statement-breakpoint
CREATE INDEX "note_purchase_buyer" ON "note_purchases" USING btree ("roll");--> statement-breakpoint
CREATE UNIQUE INDEX "note_purchase_reference" ON "note_purchases" USING btree ("reference") WHERE "note_purchases"."state" <> 'refused';--> statement-breakpoint
CREATE INDEX "note_course" ON "notes" USING btree ("course_code","state");--> statement-breakpoint
CREATE INDEX "note_owner" ON "notes" USING btree ("roll");
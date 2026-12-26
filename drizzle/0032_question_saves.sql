CREATE TABLE "question_saves" (
	"question_id" uuid NOT NULL,
	"roll" varchar(7) NOT NULL,
	"saved" boolean NOT NULL,
	"changed_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "question_saves_roll_question_id_pk" PRIMARY KEY("roll","question_id")
);
--> statement-breakpoint
ALTER TABLE "question_saves" ADD CONSTRAINT "question_saves_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE cascade ON UPDATE no action;
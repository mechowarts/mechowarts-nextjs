CREATE TABLE "private_final_results" (
	"clerk_user_id" text NOT NULL,
	"final_exam_id" uuid NOT NULL,
	"state" "result_state" NOT NULL,
	"score" numeric(6, 2),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "private_final_results_clerk_user_id_final_exam_id_pk" PRIMARY KEY("clerk_user_id","final_exam_id"),
	CONSTRAINT "private_final_results_score_check" CHECK (("private_final_results"."state" = 'score' and "private_final_results"."score" is not null and "private_final_results"."score" >= 0) or ("private_final_results"."state" = 'absent' and "private_final_results"."score" is null))
);
--> statement-breakpoint
ALTER TABLE "private_final_results" ADD CONSTRAINT "private_final_results_final_exam_id_final_exams_id_fk" FOREIGN KEY ("final_exam_id") REFERENCES "public"."final_exams"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "private_final_results_exam_idx" ON "private_final_results" USING btree ("final_exam_id");
CREATE TABLE "roll_accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"roll" varchar(7) NOT NULL,
	"series_code" varchar(2) NOT NULL,
	"full_name" varchar(100) NOT NULL,
	"password_hash" text NOT NULL,
	"request_code" text NOT NULL,
	"approved_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "roll_accounts_roll_unique" UNIQUE("roll"),
	CONSTRAINT "roll_matches_series" CHECK ("roll_accounts"."roll" ~ '^[0-9]{2}08[0-9]{3}$' and left("roll_accounts"."roll",2)="roll_accounts"."series_code")
);
--> statement-breakpoint
CREATE TABLE "roll_attempts" (
	"roll" varchar(7) PRIMARY KEY NOT NULL,
	"attempts" integer NOT NULL,
	"until" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "roll_sessions" (
	"digest" text PRIMARY KEY NOT NULL,
	"account_id" uuid NOT NULL,
	"expires" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "roll_accounts" ADD CONSTRAINT "roll_accounts_series_code_series_code_fk" FOREIGN KEY ("series_code") REFERENCES "public"."series"("code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "roll_sessions" ADD CONSTRAINT "roll_sessions_account_id_roll_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."roll_accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "roll_sessions_account_idx" ON "roll_sessions" USING btree ("account_id");
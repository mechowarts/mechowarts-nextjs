CREATE TABLE "chat_messages" (
	"id" serial PRIMARY KEY NOT NULL,
	"client_id" uuid NOT NULL,
	"sender" varchar(7) NOT NULL,
	"recipient" varchar(7),
	"series_code" varchar(2),
	"body" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chat_sender_request" UNIQUE("sender","client_id"),
	CONSTRAINT "chat_destination" CHECK (("chat_messages"."recipient" is null) <> ("chat_messages"."series_code" is null) and ("chat_messages"."series_code" is null or "chat_messages"."series_code"=left("chat_messages"."sender",2)) and "chat_messages"."sender" is distinct from "chat_messages"."recipient"),
	CONSTRAINT "chat_body_length" CHECK (char_length(trim("chat_messages"."body")) between 1 and 4000)
);
--> statement-breakpoint
CREATE TABLE "student_data_links" (
	"account_id" text PRIMARY KEY NOT NULL,
	"roll" varchar(7) NOT NULL,
	"linked_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "chat_series_messages" ON "chat_messages" USING btree ("series_code","id");--> statement-breakpoint
CREATE INDEX "chat_outgoing" ON "chat_messages" USING btree ("sender","recipient","id");--> statement-breakpoint
CREATE INDEX "chat_incoming" ON "chat_messages" USING btree ("recipient","sender","id");
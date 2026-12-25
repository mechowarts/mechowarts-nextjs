CREATE TABLE "notification_states" (
	"roll" varchar(7) NOT NULL,
	"key" varchar(200) NOT NULL,
	"cleared" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "notification_states_roll_key_pk" PRIMARY KEY("roll","key"),
	CONSTRAINT "notification_roll_format" CHECK ("notification_states"."roll" ~ '^[0-9]{2}08[0-9]{3}$')
);

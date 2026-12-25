CREATE TABLE "league_weeks" (
	"roll" varchar(7) NOT NULL,
	"week" date NOT NULL,
	"series_code" varchar(2) NOT NULL,
	"tier" integer NOT NULL,
	"xp" integer NOT NULL,
	"place" integer NOT NULL,
	"next_tier" integer NOT NULL,
	CONSTRAINT "league_weeks_roll_week_pk" PRIMARY KEY("roll","week"),
	CONSTRAINT "league_tiers" CHECK ("league_weeks"."tier" between 1 and 3 and "league_weeks"."next_tier" between 1 and 3)
);
--> statement-breakpoint
CREATE INDEX "league_series_week" ON "league_weeks" USING btree ("series_code","week");
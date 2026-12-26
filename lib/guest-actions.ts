"use server";
import { randomBytes, randomInt } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getScheduleDb } from "@/db";
import { rollAccounts, rollSessions } from "@/db/schema";
import { guestMode } from "./guest-rules";
import { digest } from "./roll-credentials";
import { rollCookie } from "./roll-session";

const HOURS = 24;
const MOST_GUESTS = 500;
const MOST_PER_NETWORK = 20;
/** The made-up student whose progress every guest starts with. */
const SAMPLE = "2408901";

const TABLES_BY_ROLL = [
  "student_data_links",
  "focus_sessions",
  "topic_xp",
  "lesson_steps",
  "lesson_reviews",
  "question_tries",
  "question_seen",
  "question_saves",
  "mock_tests",
  "championship_entries",
  "student_badges",
  "semester_results",
  "league_weeks",
  "student_presence",
  "student_profile_fields",
  "notification_states",
];
const TABLES_BY_KEY = {
  private_topic_progress: "user_id",
  private_slide_progress: "user_id",
  private_attendance: "user_id",
  private_results: "clerk_user_id",
  private_final_results: "clerk_user_id",
};

/** Opens a private account that lasts a day, filled with sample progress. */
export async function startGuest(): Promise<string> {
  if (!guestMode()) return "Guest access is not available here.";
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + HOURS * 3600_000);
  const address =
    (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const network = "~" + digest("guest:" + address).slice(0, 6);
  try {
    const problem = await getScheduleDb().transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext('guests'))`);
      const tries = await tx.execute<{ attempts: number }>(sql`
        insert into roll_attempts(roll,attempts,until)
        values (${network},1,now() + interval '1 hour')
        on conflict (roll) do update set
          attempts = case when roll_attempts.until <= now() then 1 else roll_attempts.attempts + 1 end,
          until = case when roll_attempts.until <= now() then excluded.until else roll_attempts.until end
        returning attempts`);
      if (tries.rows[0].attempts > MOST_PER_NETWORK)
        return "Too many guests from your network. Try again in an hour.";

      const old = sql`select roll from roll_accounts where approved_by = 'guest'
        and created_at < now() - make_interval(hours => ${HOURS})`;
      for (const table of TABLES_BY_ROLL)
        await tx.execute(
          sql`delete from ${sql.identifier(table)} where roll in (${old})`,
        );
      for (const [table, column] of Object.entries(TABLES_BY_KEY))
        await tx.execute(
          sql`delete from ${sql.identifier(table)} where ${sql.identifier(column)} in (select 'student:' || roll from (${old}) gone)`,
        );
      await tx.execute(sql`delete from roll_accounts where roll in (${old})`);

      const taken = new Set(
        (
          await tx
            .select({ roll: rollAccounts.roll })
            .from(rollAccounts)
            .where(eq(rollAccounts.approvedBy, "guest"))
        ).map((row) => row.roll),
      );
      if (taken.size >= MOST_GUESTS)
        return "Every guest place is taken. Try again later.";
      let roll: string;
      do roll = "2408" + randomInt(100, 900);
      while (taken.has(roll));

      const [account] = await tx
        .insert(rollAccounts)
        .values({
          roll,
          seriesCode: "24",
          fullName: "Guest",
          // Not a hash, so no password can ever match it.
          passwordHash: "guest",
          approvedBy: "guest",
        })
        .returning({ id: rollAccounts.id });
      await tx
        .insert(rollSessions)
        .values({ accountId: account.id, digest: digest(token), expires });

      // Keep the sample students' study time recent, so rankings never look old.
      await tx.execute(sql`
        update focus_sessions set ends_at = ends_at + make_interval(days => late.days)
        from (select greatest(0, (now()::date - max(ends_at)::date) - 1)::int as days
          from focus_sessions where roll like '24089%') late
        where roll like '24089%' and late.days > 0`);
      const key = "student:" + roll;
      const sample = "student:" + SAMPLE;
      await tx.execute(sql`
        insert into focus_sessions(roll,course_id,minutes,ends_at)
        select ${roll},course_id,minutes,ends_at from focus_sessions
        where roll = ${SAMPLE} and ends_at <= now()`);
      await tx.execute(sql`
        insert into topic_xp(roll,course_id,topic_key,earned_on)
        select ${roll},course_id,topic_key,earned_on from topic_xp where roll = ${SAMPLE}`);
      await tx.execute(sql`
        insert into private_topic_progress(user_id,course_id,topic_key,status)
        select ${key},course_id,topic_key,status from private_topic_progress where user_id = ${sample}`);
      await tx.execute(sql`
        insert into private_results(clerk_user_id,class_test_id,state,score)
        select ${key},class_test_id,state,score from private_results where clerk_user_id = ${sample}`);
      return "";
    });
    if (problem) return problem;
    (await cookies()).set(rollCookie, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires,
    });
  } catch (error) {
    console.error(
      "Guest access failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return "We couldn’t open guest access. Please try again.";
  }
  redirect("/dashboard");
}

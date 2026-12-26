import "server-only";
import { eq, sql } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { studentDataLinks } from "@/db/schema";
import type { StudentProfile } from "@/lib/student-session";
import {
  approvedRoll,
  studentRoll,
  verifiedClerkStudent,
} from "./student-directory";

/** Whether this account was approved and opened once. */
export async function wasUsed(accountId: string) {
  const [link] = await getScheduleDb()
    .select({ roll: studentDataLinks.roll })
    .from(studentDataLinks)
    .where(eq(studentDataLinks.accountId, accountId));
  return !!link;
}

// Personal records use this shared identifier, after the session has passed
// approval. Class roles use the same roll; administrator access never does.
export async function studentDataId(profile: StudentProfile) {
  const roll = studentRoll(profile);
  const key = "student:" + roll;
  const db = getScheduleDb();
  const [existing] = await db
    .select({ roll: studentDataLinks.roll })
    .from(studentDataLinks)
    .where(eq(studentDataLinks.accountId, profile.id));
  if (existing) return key;

  const other = profile.roll
    ? await verifiedClerkStudent(roll)
        .then((person) => person?.id)
        .catch(() => null)
    : await approvedRoll(roll);
  const sources = other ? [profile.id, other] : [profile.id];
  await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${key}))`);
    const linked = await tx
      .insert(studentDataLinks)
      .values(sources.map((accountId) => ({ accountId, roll })))
      .onConflictDoNothing()
      .returning({ id: studentDataLinks.accountId });
    if (!linked.length) return;
    const ids = sql.join(
      linked.map((row) => sql`${row.id}`),
      sql`, `,
    );
    // Retain source rows. Resolve old conflicts once, without replaying a cleared
    // absence or an old study status on subsequent logins.
    await tx.execute(sql`
     with absences as (
       insert into private_attendance(user_id,course_id,occurrence,present)
       select ${key},course_id,occurrence,false from private_attendance
       where user_id in (${ids}) and not present on conflict do nothing
     ), topics as (
       insert into private_topic_progress(user_id,course_id,topic_key,status)
       select distinct on (course_id,topic_key) ${key},course_id,topic_key,status
       from private_topic_progress where user_id in (${ids})
       order by course_id,topic_key,(status='Learned') desc on conflict do nothing
     ), earned as (
       insert into topic_xp(roll,course_id,topic_key)
       select distinct ${roll},course_id,topic_key from private_topic_progress
       where user_id in (${ids}) and status='Learned' on conflict do nothing
     ), slides as (
       insert into private_slide_progress(user_id,slide_id,status)
       select distinct on (slide_id) ${key},slide_id,status from private_slide_progress
       where user_id in (${ids}) order by slide_id,(status='Done') desc on conflict do nothing
     ), tests as (
       insert into private_results(clerk_user_id,class_test_id,state,score,created_at,updated_at,version)
       select distinct on (class_test_id) ${key},class_test_id,state,score,created_at,updated_at,version
       from private_results where clerk_user_id in (${ids}) order by class_test_id,updated_at desc,version desc on conflict do nothing
     )
     insert into private_final_results(clerk_user_id,final_exam_id,state,score,created_at,updated_at,version)
     select distinct on (final_exam_id) ${key},final_exam_id,state,score,created_at,updated_at,version
     from private_final_results where clerk_user_id in (${ids}) order by final_exam_id,updated_at desc,version desc on conflict do nothing
   `);
  });
  return key;
}

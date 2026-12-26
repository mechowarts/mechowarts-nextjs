import "server-only";
import { eq, sql, type AnyColumn } from "drizzle-orm";
import type { getScheduleDb } from "@/db";
import {
  classTests,
  lectureSlides,
  privateTopicProgress,
  questionFixes,
  questions,
  topicProgress,
  topicXp,
} from "@/db/schema";
import { rewordedTopics } from "./rewording";
import { splitSyllabus } from "./syllabus";

type Tx = Parameters<
  Parameters<ReturnType<typeof getScheduleDb>["transaction"]>[0]
>[0];

/** The old and the new keys, as a table for one query. */
const table = (moved: Map<string, string>) =>
  sql`(values ${sql.join(
    [...moved].map(([before, after]) => sql`(${before}::text, ${after}::text)`),
    sql`, `,
  )}) as moved(before, after)`;

/** A list of keys with the new ones in their old places. */
const movedList = (column: AnyColumn, moved: Map<string, string>) =>
  sql`(select coalesce(jsonb_agg(coalesce(moved.after, item.key) order by item.place), '[]'::jsonb)
    from jsonb_array_elements_text(${column}) with ordinality as item(key, place)
    left join ${table(moved)} on moved.before = item.key)`;

/**
 * Keeps what is linked to the topics that were only reworded when the syllabus
 * of a semester's course is saved.
 */
export async function moveCourseTopics(
  tx: Tx,
  courseId: string,
  before: string | null,
  after: string | null,
) {
  const moved = rewordedTopics(before, after);
  if (!moved.size) return;

  for (const progress of [privateTopicProgress, topicProgress]) {
    // What was left at the new key long ago gives way to what counts today.
    const sameUser =
      progress === privateTopicProgress
        ? sql`and today.user_id = ${privateTopicProgress.userId}`
        : sql``;
    await tx.delete(progress).where(
      sql`${progress.courseId} = ${courseId} and exists (
        select 1 from ${table(moved)} join ${progress} as today on today.topic_key = moved.before
        where today.course_id = ${courseId} and moved.after = ${progress.topicKey} ${sameUser})`,
    );
    await tx.execute(
      sql`update ${progress} set topic_key = moved.after from ${table(moved)}
        where course_id = ${courseId} and topic_key = moved.before`,
    );
  }
  // XP is never lost, so a topic that already paid under both names keeps both.
  await tx.execute(
    sql`update ${topicXp} as paid set topic_key = moved.after from ${table(moved)}
      where paid.course_id = ${courseId} and paid.topic_key = moved.before and not exists (
        select 1 from ${topicXp} as other
        where other.roll = paid.roll and other.course_id = paid.course_id and other.topic_key = moved.after)`,
  );
  await tx
    .update(lectureSlides)
    .set({
      topicKeys: movedList(lectureSlides.topicKeys, moved),
      taughtTopicKeys: movedList(lectureSlides.taughtTopicKeys, moved),
      version: sql`${lectureSlides.version} + 1`,
    })
    .where(
      sql`${lectureSlides.courseId} = ${courseId} and exists (select 1 from ${table(moved)}
        where (${lectureSlides.topicKeys} || ${lectureSlides.taughtTopicKeys}) ? moved.before)`,
    );

  // A test also keeps the names of its topics.
  const names = new Map(
    [before, after]
      .flatMap((syllabus) => splitSyllabus(syllabus))
      .flatMap(({ topics }) => topics.map(({ key, text }) => [key, text])),
  );
  const tests = await tx
    .select({ id: classTests.id, keys: classTests.topicKeys })
    .from(classTests)
    .where(eq(classTests.courseId, courseId));
  for (const { id, keys } of tests) {
    if (!keys.some((key) => moved.has(key))) continue;
    const topicKeys = keys.map((key) => moved.get(key) ?? key);
    const topics = topicKeys.map((key) => names.get(key));
    await tx
      .update(classTests)
      .set({
        topicKeys,
        ...(topics.every(Boolean) && { topics: topics.join("; ") }),
      })
      .where(eq(classTests.id, id));
  }
}

/** The same for the shared curriculum, where the questions are linked. */
export async function moveQuestionTopics(
  tx: Tx,
  code: string,
  before: string,
  after: string,
) {
  const moved = rewordedTopics(before, after);
  if (!moved.size) return;
  await tx.execute(
    sql`update ${questions} set topic_key = moved.after from ${table(moved)}
      where course_code = ${code} and topic_key = moved.before`,
  );
  // Undoing a fix brings the topic back that the question had before it.
  await tx.execute(
    sql`update ${questionFixes} as fix
      set before = jsonb_set(fix.before, '{topicKey}', to_jsonb(moved.after))
      from ${table(moved)}, ${questions} as question
      where question.id = fix.question_id and question.course_code = ${code}
        and fix.before ->> 'topicKey' = moved.before`,
  );
}

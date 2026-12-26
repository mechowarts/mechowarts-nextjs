import "server-only";
import { and, gte, inArray, ne, sql } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { championships, questions } from "@/db/schema";
import { clock } from "@/lib/clock";
import { ActionError } from "@/lib/schedule/run-action";
import { GRACE, HELD } from "./rules";

type Db = Pick<ReturnType<typeof getScheduleDb>, "select">;

/**
 * Those of `ids` that a championship could ask right now: every quick question
 * of the courses it covers. Closing only the ones in the paper would show which
 * they are. Until it is over nobody sees their solutions or changes them, so
 * everything that leads to an answer asks here first.
 */
export async function heldQuestions(
  ids: string[],
  // Inside a transaction, pass it: a second connection could wait forever.
  db: Db = getScheduleDb(),
) {
  if (!ids.length) return new Set<string>();
  const rows = await db
    .select({ id: questions.id })
    .from(questions)
    .innerJoin(
      championships,
      sql`${championships.covers} @> jsonb_build_array(jsonb_build_object('course', ${questions.courseCode}))`,
    )
    .where(
      and(
        inArray(questions.id, ids),
        ne(questions.kind, "written"),
        gte(championships.closesAt, new Date(clock().getTime() - GRACE)),
      ),
    );
  return new Set(rows.map(({ id }) => id));
}

/** Says why, when a question has to wait for a championship. */
export async function refuseHeld(id: string, db?: Db) {
  if ((await heldQuestions([id], db)).has(id)) throw new ActionError(HELD);
}

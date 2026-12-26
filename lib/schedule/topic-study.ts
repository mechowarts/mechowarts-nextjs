import "server-only";
import { and, eq, inArray } from "drizzle-orm";
import { after } from "next/server";
import type { getScheduleDb } from "@/db";
import { privateTopicProgress } from "@/db/schema";
import { awardBadges } from "@/lib/badges/data";
import { earnTopicXp } from "@/lib/xp/data";
import type { ScheduleAccess } from "./access";
import type { TopicStudyStatus } from "./topics";

type Tx = Parameters<
  Parameters<ReturnType<typeof getScheduleDb>["transaction"]>[0]
>[0];

/** Saves what a student knows about some topics. No status takes it away. */
export async function writeTopicStudy(
  tx: Tx,
  userId: string,
  courseId: string,
  keys: string[],
  status: TopicStudyStatus | null,
  preserveLearned = false,
) {
  const table = privateTopicProgress;
  if (status === null) {
    await tx
      .delete(table)
      .where(
        and(
          eq(table.userId, userId),
          eq(table.courseId, courseId),
          inArray(table.topicKey, keys),
        ),
      );
    return;
  }
  const insert = tx
    .insert(table)
    .values(keys.map((topicKey) => ({ userId, courseId, topicKey, status })));
  if (preserveLearned && status === "Studying")
    await insert.onConflictDoNothing();
  else
    await insert.onConflictDoUpdate({
      target: [table.userId, table.courseId, table.topicKey],
      set: { status },
    });
  if (status === "Learned") await earnTopicXp(tx, userId, courseId, keys);
}

/** Runs once the student has their answer, so saving never waits or fails. */
export function lookForBadges(access: ScheduleAccess) {
  after(() => awardBadges(access.studentId.replace("student:", "")));
}

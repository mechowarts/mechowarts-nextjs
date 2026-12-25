"use server";
import { sql } from "drizzle-orm";
import { z } from "zod";
import { getScheduleDb } from "@/db";
import { semesterResults } from "@/db/schema";
import { todayInDhaka } from "@/lib/schedule/dates";
import { ActionError, runAction } from "@/lib/schedule/run-action";
import { loadDegree, savedResults } from "./data";
import { gradesIssue, results } from "./grades";

const resultInput = z.object({
  level: z.string().max(3),
  grades: z.record(z.string().max(24), z.string().max(2)),
});

/** Saves the student's own grades, and pays for every semester that rose. */
export async function saveResult(input: z.input<typeof resultInput>) {
  return runAction(async (access) => {
    const read = resultInput.safeParse(input);
    if (!read.success)
      throw new ActionError("Choose a grade from the list for each course.");
    const { level, grades } = read.data;
    const { courses, finished } = await loadDegree(access);
    if (!finished.includes(level))
      throw new ActionError("You can add results once this semester is over.");
    const issue = gradesIssue(
      courses.filter((course) => course.level === level),
      grades,
    );
    if (issue) throw new ActionError(issue);
    const roll = access.studentId.slice(8);
    return getScheduleDb().transaction(async (tx) => {
      await tx.execute(
        sql`select pg_advisory_xact_lock(hashtext(${"results:" + roll}))`,
      );
      const saved = await savedResults(tx, roll);
      const all = results(
        courses,
        new Map([
          ...saved.map((row) => [row.level, row.grades] as const),
          [level, grades] as const,
        ]),
      );
      const today = todayInDhaka();
      let earned = 0;
      // A changed grade moves the CGPA of every later semester too.
      const rows = all.flatMap(({ level: at, xp }) => {
        const old = saved.find((row) => row.level === at);
        // Only the semester being saved can add to what it already paid.
        // Otherwise lowering an earlier one would raise the later ones.
        const paid = at === level ? Math.max(xp, old?.xp ?? 0) : old!.xp || xp;
        const more = paid - (old?.xp ?? 0);
        if (at !== level && !more) return [];
        earned += more;
        return {
          roll,
          level: at,
          grades: at === level ? grades : old!.grades,
          xp: paid,
          earnedOn: old?.earnedOn ?? (paid ? today : null),
        };
      });
      await tx
        .insert(semesterResults)
        .values(rows)
        .onConflictDoUpdate({
          target: [semesterResults.roll, semesterResults.level],
          set: {
            grades: sql`excluded.grades`,
            xp: sql`excluded.xp`,
            earnedOn: sql`excluded.earned_on`,
          },
        });
      return { earned, cgpa: all.at(-1)!.cgpa };
    });
  });
}

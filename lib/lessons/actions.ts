"use server";
import { z } from "zod";
import { getScheduleDb } from "@/db";
import { lessonSteps } from "@/db/schema";
import { ActionError, runAction } from "@/lib/schedule/run-action";
import { allRight, bothRight } from "./check";
import { learnTopics } from "./learned";
import { lessons, STEP_XP, STEPS } from "./lessons";
import { saveReview } from "./reviews";

const seed = z.number().int().min(0).max(4294967295);
const answers = z
  .array(z.union([z.number(), z.array(z.number()).max(20)]))
  .max(20);
const resistor = z.number().positive().max(10_000).optional();
const input = z.object({
  lesson: z.string().max(80),
  step: z.enum(STEPS),
  /** What was answered, for the step that practises. */
  practised: z
    .object({
      seed,
      answers,
      settings: z.array(z.record(z.string().max(40), z.number())).max(10),
      circuits: z
        .array(
          z.object({
            minus1: resistor,
            minus2: resistor,
            ground: resistor,
            top: resistor,
            bottom: resistor,
          }),
        )
        .max(10)
        .optional(),
    })
    .optional(),
});

/** Remembers a finished step. It pays its XP the first time only. */
export async function finishStep(values: z.input<typeof input>) {
  return runAction(async (access) => {
    const read = input.safeParse(values);
    const lesson = lessons.find(({ id }) => id === read.data?.lesson);
    if (!read.success || !lesson)
      throw new ActionError("That step was not found.");
    const { step, practised } = read.data;
    if (step === "build" && !(practised && allRight(lesson, practised)))
      throw new ActionError("One of the answers is not right yet.");
    const added = await getScheduleDb()
      .insert(lessonSteps)
      .values({
        roll: access.studentId.replace("student:", ""),
        lesson: lesson.id,
        step,
      })
      .onConflictDoNothing()
      .returning({ step: lessonSteps.step });
    return {
      xp: added.length ? STEP_XP[step] : 0,
      /** Topics that this step finished. */
      learned: await learnTopics(access, lesson),
    };
  });
}

const again = z.object({ lesson: z.string().max(80), seed, answers });

/** Remembers that a lesson was gone over again. Each round pays once. */
export async function finishReview(values: z.input<typeof again>) {
  return runAction(async (access) => {
    const read = again.safeParse(values);
    const lesson = lessons.find(({ id }) => id === read.data?.lesson);
    if (!read.success || !lesson)
      throw new ActionError("That lesson was not found.");
    if (!bothRight(lesson, read.data))
      throw new ActionError("One of the answers is not right yet.");
    const saved = await saveReview(
      access.studentId.replace("student:", ""),
      lesson.id,
    );
    if (!saved) throw new ActionError("This lesson has not come back yet.");
    return saved;
  });
}

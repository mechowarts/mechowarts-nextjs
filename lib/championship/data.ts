import "server-only";
import { and, asc, desc, eq, gt, inArray, isNotNull, sql } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import {
  championshipEntries,
  championshipQuestions,
  championships,
  curriculum,
  questions,
} from "@/db/schema";
import { clock } from "@/lib/clock";
import { rollOf } from "@/lib/questions/change";
import { drawFormulas } from "@/lib/questions/formulas";
import { isRight, questionsHref } from "@/lib/questions/marking";
import {
  courseQuestions,
  isQuick,
  loadQuestions,
  solutionOf,
  topicId,
} from "@/lib/questions/practice";
import { openCourses } from "@/lib/questions/semester";
import { canEditContent, type ScheduleAccess } from "@/lib/schedule/access";
import { isDateString } from "@/lib/schedule/dates";
import { studentDirectory } from "@/lib/student-directory";
import type { Target } from "./draw";
import { isPlayer } from "./marks";
import { optionOrder, questionOrder } from "./order";
import {
  activeSemester,
  findChampionship,
  fridayAfter,
  planPaper,
  semesterFor,
} from "./plan";
import { dayOff, GRACE, nextFriday, SMALLEST_PAPER, timesOf } from "./rules";

const FIRST_PLACES = 10;
const MOST_LISTED = 8;

type Entry = typeof championshipEntries.$inferSelect;

/** The championship that is open or comes next, as this student may see it. */
export async function loadChampionship(access: ScheduleAccess, now = clock()) {
  const at = now.getTime();
  const series = access.ownSeries;
  const friday = nextFriday(at);
  const times = { friday, ...timesOf(friday), now: at };
  const written = await findChampionship(series, friday);
  if (written) {
    const [entry] = await getScheduleDb()
      .select()
      .from(championshipEntries)
      .where(
        and(
          eq(championshipEntries.championshipId, written.id),
          eq(championshipEntries.roll, rollOf(access)),
        ),
      );
    if (!entry)
      return {
        ...times,
        state: "open" as const,
        count: await sizeOf(written.id),
        covers: await practiceFor(access, written.covers),
      };
    if (entry.submittedAt || entry.endsAt.getTime() <= at)
      return {
        ...times,
        state: "done" as const,
        count: await sizeOf(written.id),
        answered: Object.keys(entry.answers).length,
        submitted: !!entry.submittedAt,
      };
    return {
      ...times,
      state: "running" as const,
      endsAt: entry.endsAt.getTime(),
      secondsLeft: Math.ceil((entry.endsAt.getTime() - at) / 1000),
      questions: await loadPaper(written.id, entry),
    };
  }
  const semester = await activeSemester(series);
  if (!semester) return { state: "no semester" as const };
  const off = dayOff(semester, friday);
  if (off)
    return {
      ...times,
      state: "skipped" as const,
      reason: off,
      next: fridayAfter(semester, friday),
    };
  const { paper, covers } = await planPaper(
    await semesterFor(semester),
    friday,
  );
  if (paper.length < SMALLEST_PAPER)
    return { ...times, state: "too few" as const };
  return {
    ...times,
    state: at < times.opensAt ? ("before" as const) : ("open" as const),
    count: paper.length,
    covers: await practiceFor(access, covers),
  };
}

const sizeOf = (championship: string) =>
  getScheduleDb().$count(
    championshipQuestions,
    eq(championshipQuestions.championshipId, championship),
  );

/** What a paper covers, each with the way to practise exactly that. */
async function practiceFor(access: ScheduleAccess, covers: Target[]) {
  return Promise.all(
    covers.map(async ({ course, topics: names }) => {
      const { title, topics, rows } = await courseQuestions(access, course);
      const own = topics.filter(({ text }) =>
        names.includes(text.replace(/\.$/, "")),
      );
      const keys = new Set<string | null>(own.map(({ key }) => key));
      const list = rows.filter(
        (row) => isQuick(row) && (!names.length || keys.has(row.topicKey)),
      );
      return {
        course,
        title,
        topics: names,
        count: list.length,
        tried: list.filter((row) => row.right !== null).length,
        href: questionsHref({
          course,
          ...(names.length
            ? { topic: own.map(({ key }) => topicId(key)).join(",") }
            : { view: "all" }),
          kind: "quick",
          // Where they stopped: the first new one.
          n:
            Math.max(
              0,
              list.findIndex((row) => row.right === null),
            ) + 1,
        }),
      };
    }),
  );
}
export type Cover = Awaited<ReturnType<typeof practiceFor>>[number];

/**
 * The paper of one student while the time runs, in their own order. Nothing
 * here says which answer is right, or where a question or an option stands in
 * the question bank.
 */
async function loadPaper(championship: string, { roll, answers }: Entry) {
  const rows = await getScheduleDb()
    .select({
      id: questions.id,
      kind: questions.kind,
      body: questions.body,
      choices: questions.choices,
      unit: questions.unit,
      figures: questions.figures,
    })
    .from(championshipQuestions)
    .innerJoin(questions, eq(questions.id, championshipQuestions.questionId))
    .where(eq(championshipQuestions.championshipId, championship));
  return questionOrder(
    championship,
    roll,
    rows.map(({ id }) => id),
  ).map((id, i) => {
    const { kind, body, choices, unit, figures } = rows.find(
      (row) => row.id === id,
    )!;
    const order = choices && optionOrder(championship, roll, id, choices);
    const answer = (answers[id] as string | undefined) ?? null;
    return {
      /** Its place in this student's paper, which is how they answer it. */
      n: i + 1,
      kind,
      unit: kind === "number" ? unit : null,
      body: drawFormulas(body, figures),
      choices:
        choices && order
          ? order.map((option) => drawFormulas(choices[option], figures))
          : null,
      answer: answer && order ? String(order.indexOf(Number(answer))) : answer,
    };
  });
}
export type PaperQuestion = Awaited<ReturnType<typeof loadPaper>>[number];

/** Fridays that are marked, newest first, with this student's own result. */
export async function listFridays(access: ScheduleAccess, series: string) {
  const rows = await getScheduleDb()
    .select({
      day: championships.day,
      covers: championships.covers,
      count:
        sql<number>`(select count(*) from championship_questions q where q.championship_id = championships.id)`.mapWith(
          Number,
        ),
      marks: championshipEntries.marks,
      place: championshipEntries.place,
    })
    .from(championships)
    .leftJoin(
      championshipEntries,
      and(
        eq(championshipEntries.championshipId, championships.id),
        eq(championshipEntries.roll, rollOf(access)),
      ),
    )
    .where(
      and(
        eq(championships.seriesCode, series),
        isNotNull(championships.settledAt),
      ),
    )
    .orderBy(desc(championships.day))
    .limit(MOST_LISTED);
  const codes = [
    ...new Set(rows.flatMap(({ covers }) => covers.map((c) => c.course))),
  ];
  const titles = new Map(
    codes.length
      ? (
          await getScheduleDb()
            .select({ code: curriculum.code, title: curriculum.title })
            .from(curriculum)
            .where(inArray(curriculum.code, codes))
        ).map(({ code, title }) => [code, title])
      : [],
  );
  return rows.map(({ covers, ...row }) => ({
    ...row,
    courses: covers.map(({ course }) => titles.get(course) ?? course),
  }));
}
export type PastFriday = Awaited<ReturnType<typeof listFridays>>[number];

/**
 * A championship that is marked: the first places, every question with its
 * solution, and how this student did. Nothing for a series they don't belong
 * to or look after.
 */
export async function loadResults(
  access: ScheduleAccess,
  day: string,
  series = access.ownSeries,
) {
  const manages = canEditContent(access, series);
  if (series !== access.ownSeries && !manages) return null;
  if (!isDateString(day)) return null;
  const championship = await findChampionship(series, day);
  if (!championship?.settledAt) return null;
  const { id } = championship;
  const roll = rollOf(access);
  const db = getScheduleDb();
  const [entries, rows, { people }, open] = await Promise.all([
    db
      .select()
      .from(championshipEntries)
      .where(eq(championshipEntries.championshipId, id))
      .orderBy(asc(championshipEntries.place), asc(championshipEntries.roll)),
    db
      .select({
        question: questions,
        everyoneRight: championshipQuestions.everyoneRight,
        version: championshipQuestions.version,
      })
      .from(championshipQuestions)
      .innerJoin(questions, eq(questions.id, championshipQuestions.questionId))
      .where(eq(championshipQuestions.championshipId, id)),
    studentDirectory(),
    openCourses(access),
  ]);
  const own = entries.find((entry) => entry.roll === roll);
  const ids = questionOrder(
    id,
    roll,
    rows.map(({ question }) => question.id),
  );
  const views = await loadQuestions(access, ids);
  return {
    id,
    day,
    series,
    players: entries.filter(isPlayer).length,
    own: own && {
      marks: own.marks ?? 0,
      place: own.place,
      xp: own.xp ?? 0,
    },
    first: entries
      .filter(({ place }) => place !== null && place <= FIRST_PLACES)
      .map(({ roll, place, marks }) => {
        const person = people.find((person) => person.roll === roll);
        return {
          roll,
          place: place!,
          marks: marks ?? 0,
          name: person?.name ?? roll,
          image: person?.image ?? null,
        };
      }),
    /** Only for whoever looks after the questions of this series. */
    correct: manages
      ? {
          changed: rows.filter(
            ({ question, version }) => question.version !== version,
          ).length,
        }
      : null,
    questions: views.map((view) => {
      const { question, everyoneRight } = rows.find(
        ({ question }) => question.id === view.id,
      )!;
      const order =
        question.choices && optionOrder(id, roll, view.id, question.choices);
      const shown = (index: number | null) =>
        order && index !== null ? order.indexOf(index) : index;
      const answer = own ? (own.answers[view.id] ?? null) : undefined;
      // Tonight's championship can ask it again.
      const solution = view.held ? null : solutionOf(question);
      return {
        ...view,
        choices: order && view.choices && order.map((i) => view.choices![i]),
        /** As it stood on their paper. Not there when they didn't take part. */
        answer: answer && order ? String(shown(Number(answer))) : answer,
        correct: own && !view.held ? isRight(question, answer ?? null) : null,
        solution: solution && {
          ...solution,
          answerIndex: shown(solution.answerIndex),
        },
        everyoneRight,
        /** Reports and saving belong to the courses they can open. */
        open: open.has(view.course.code),
      };
    }),
  };
}
export type Results = NonNullable<Awaited<ReturnType<typeof loadResults>>>;

/** Series this person looks after besides their own, for corrections. */
export const otherSeries = (access: ScheduleAccess) =>
  access.contentSeries.filter((series) => series !== access.ownSeries);

/**
 * For the bell: whether one is open that this student has not started, and
 * their results since a time. Run `settleDue` first.
 */
export async function championshipNews(
  access: ScheduleAccess,
  since: Date,
  now = clock(),
) {
  const roll = rollOf(access);
  const at = now.getTime();
  const friday = nextFriday(at);
  const { opensAt, closesAt } = timesOf(friday);
  const [results, isOpen] = await Promise.all([
    getScheduleDb()
      .select({
        day: championships.day,
        closesAt: championships.closesAt,
        marks: championshipEntries.marks,
        place: championshipEntries.place,
        xp: championshipEntries.xp,
        count:
          sql<number>`(select count(*) from championship_questions q where q.championship_id = championships.id)`.mapWith(
            Number,
          ),
      })
      .from(championshipEntries)
      .innerJoin(
        championships,
        eq(championships.id, championshipEntries.championshipId),
      )
      .where(
        and(
          eq(championshipEntries.roll, roll),
          isNotNull(championships.settledAt),
          gt(championships.closesAt, since),
        ),
      )
      .orderBy(desc(championships.day)),
    at >= opensAt && at < closesAt && waitsFor(access, friday),
  ]);
  return {
    open: isOpen ? { day: friday, opensAt, closesAt } : null,
    results: results.map(({ closesAt, marks, xp, ...row }) => ({
      ...row,
      marks: marks ?? 0,
      xp: xp ?? 0,
      /** When the results came out. */
      at: closesAt.getTime() + GRACE,
    })),
  };
}

/** Whether tonight's championship takes place and they haven't started it. */
async function waitsFor(access: ScheduleAccess, friday: string) {
  const series = access.ownSeries;
  const written = await findChampionship(series, friday);
  if (written)
    return !(await getScheduleDb().$count(
      championshipEntries,
      and(
        eq(championshipEntries.championshipId, written.id),
        eq(championshipEntries.roll, rollOf(access)),
      ),
    ));
  const semester = await activeSemester(series);
  if (!semester || dayOff(semester, friday)) return false;
  const { paper } = await planPaper(await semesterFor(semester), friday);
  return paper.length >= SMALLEST_PAPER;
}

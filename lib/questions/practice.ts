import "server-only";
import {
  and,
  asc,
  count,
  desc,
  eq,
  exists,
  gt,
  inArray,
  isNotNull,
  isNull,
  ne,
  or,
  sql,
} from "drizzle-orm";
import { z } from "zod";
import { getScheduleDb } from "@/db";
import {
  curriculum,
  mockTests,
  questionFixes,
  questionReports,
  questions,
  questionSaves,
  questionTries,
} from "@/db/schema";
import { heldQuestions } from "@/lib/championship/held";
import { clock } from "@/lib/clock";
import type { ScheduleAccess } from "@/lib/schedule/access";
import { studentDirectory } from "@/lib/student-directory";
import { rollOf } from "./change";
import { hasWords, questionCourses, topicsOf, wordsIn } from "./data";
import { drawFormulas } from "./formulas";
import { askedWhere, gist, isRight, total } from "./marking";
import { openCourses, practiceLevel } from "./semester";

export { gist };

const inUse = ne(questions.state, "retired");

/** The courses of a student's own semester that have questions, with how many. */
export async function practiceCourses(access: ScheduleAccess) {
  const level = await practiceLevel(access);
  if (level === null) return [];
  return getScheduleDb()
    .select({
      code: curriculum.code,
      title: curriculum.title,
      level: curriculum.level,
      count: count(),
    })
    .from(questions)
    .innerJoin(curriculum, eq(curriculum.code, questions.courseCode))
    .where(and(inUse, eq(curriculum.level, level)))
    .groupBy(curriculum.code, curriculum.title, curriculum.level)
    .orderBy(asc(curriculum.level), asc(curriculum.code));
}
export type PracticeCourse = Awaited<
  ReturnType<typeof practiceCourses>
>[number];

/**
 * Enough of a topic's key to find it by in an address. The end tells two
 * topics with the same words apart.
 */
export const topicId = (key: string) =>
  key.slice(0, 8) + key.slice(key.lastIndexOf("-"));

/**
 * Every question of a course, without its texts, in the order to practise.
 * There are none for a course of another semester.
 */
export async function courseQuestions(access: ScheduleAccess, code: string) {
  const db = getScheduleDb();
  const [level, [course], all] = await Promise.all([
    practiceLevel(access),
    db
      .select({
        title: curriculum.title,
        syllabus: curriculum.syllabus,
        level: curriculum.level,
      })
      .from(curriculum)
      .where(eq(curriculum.code, code)),
    db
      .select({
        id: questions.id,
        kind: questions.kind,
        topicKey: questions.topicKey,
        papers: questions.papers,
        right: questionTries.right,
        triedAt: questionTries.triedAt,
        saved: questionSaves.saved,
        savedAt: questionSaves.changedAt,
      })
      .from(questions)
      .leftJoin(
        questionTries,
        and(
          eq(questionTries.questionId, questions.id),
          eq(questionTries.roll, rollOf(access)),
        ),
      )
      .leftJoin(
        questionSaves,
        and(
          eq(questionSaves.questionId, questions.id),
          eq(questionSaves.roll, rollOf(access)),
        ),
      )
      .where(and(eq(questions.courseCode, code), inUse))
      .orderBy(asc(questions.id)),
  ]);
  const rows = course?.level === level ? all : [];
  const topics = course ? topicsOf(course) : [];
  const place = new Map(topics.map((topic, i) => [topic.key, i]));
  const where = (key: string | null) => place.get(key ?? "") ?? topics.length;
  return {
    title: course?.title ?? code,
    topics,
    // What was asked most often comes first in its topic.
    rows: rows.toSorted(
      (a, b) =>
        where(a.topicKey) - where(b.topicKey) ||
        b.papers.length - a.papers.length ||
        a.id.localeCompare(b.id),
    ),
  };
}
type Row = Awaited<ReturnType<typeof courseQuestions>>["rows"][number];

export type Paper = { year: number; exam: "final" | "ct" };
export const paperId = ({ year, exam }: Paper) => exam + year;

/** The papers of a course, newest first, finals before class tests. */
export function papersOf(rows: Row[]) {
  const papers = new Map<string, Paper & { count: number; tried: number }>();
  for (const row of rows)
    for (const id of new Set(row.papers.map(paperId))) {
      const paper = papers.get(id) ?? {
        ...row.papers.find((p) => paperId(p) === id)!,
        count: 0,
        tried: 0,
      };
      paper.count++;
      if (row.right !== null) paper.tried++;
      papers.set(id, paper);
    }
  return [...papers.values()].sort(
    (a, b) => b.exam.localeCompare(a.exam) || b.year - a.year,
  );
}

/** The questions of one paper, in the order they were printed. */
export function inPaper(rows: Row[], paper: string) {
  const part = (row: Row) => row.papers.find((p) => paperId(p) === paper)?.part;
  return rows
    .filter((row) => part(row) !== undefined)
    .sort((a, b) => part(a)!.localeCompare(part(b)!, "en", { numeric: true }));
}

/** The two kinds a student can choose: marked for them, or by them. */
export const isQuick = (row: Pick<Row, "kind">) => row.kind !== "written";

/**
 * The questions of one list. What was wrong or saved when the list was opened
 * (`since`) stays in it, so its numbers don't move while someone works on it.
 */
export function pickRows(
  rows: Row[],
  topics: { key: string }[],
  {
    topic,
    paper,
    view,
    since = NaN,
  }: { topic?: string; paper?: string; view?: string; since?: number },
) {
  if (paper) return inPaper(rows, paper);
  if (topic === "other") {
    const known = new Set(topics.map(({ key }) => key));
    return rows.filter((row) => !row.topicKey || !known.has(row.topicKey));
  }
  if (topic) {
    // The championship page asks for several at once.
    const ids = topic.split(",");
    const chosen = new Set<string | null>(
      topics.map(({ key }) => key).filter((key) => ids.includes(topicId(key))),
    );
    return rows.filter((row) => chosen.has(row.topicKey));
  }
  const after = (at: Date | null) => !!at && at.getTime() > since;
  if (view === "wrong")
    return rows.filter((row) => row.right === false || after(row.triedAt));
  if (view === "saved")
    return rows.filter((row) => row.saved || after(row.savedAt));
  return rows;
}

const topicName = (course: { syllabus: string }, key: string | null) =>
  topicsOf(course)
    .find((topic) => topic.key === key)
    ?.text.replace(/\.$/, "") ?? null;

type Answers = Pick<
  typeof questions.$inferSelect,
  | "kind"
  | "answerIndex"
  | "answerValue"
  | "tolerancePercent"
  | "unit"
  | "explanation"
  | "figures"
>;
/** The answer and solution, drawn. Only for someone who has tried it. */
export const solutionOf = (row: Answers) => ({
  answerIndex: row.answerIndex,
  answerValue: row.answerValue,
  tolerancePercent: row.tolerancePercent,
  unit: row.unit,
  solution: drawFormulas(row.explanation, row.figures),
});
export type Solution = ReturnType<typeof solutionOf>;

/** Questions as a student sees them, in the order of `ids`. */
async function questionViews(access: ScheduleAccess, ids: string[]) {
  if (!ids.length) return [];
  const db = getScheduleDb();
  const roll = rollOf(access);
  const [rows, reports, held] = await Promise.all([
    db
      .select({
        question: questions,
        course: {
          code: curriculum.code,
          title: curriculum.title,
          syllabus: curriculum.syllabus,
        },
        right: questionTries.right,
        saved: questionSaves.saved,
      })
      .from(questions)
      .innerJoin(curriculum, eq(curriculum.code, questions.courseCode))
      .leftJoin(
        questionTries,
        and(
          eq(questionTries.questionId, questions.id),
          eq(questionTries.roll, roll),
        ),
      )
      .leftJoin(
        questionSaves,
        and(
          eq(questionSaves.questionId, questions.id),
          eq(questionSaves.roll, roll),
        ),
      )
      .where(inArray(questions.id, ids)),
    db
      .select({
        questionId: questionReports.questionId,
        roll: questionReports.roll,
        reason: questionReports.reason,
        note: questionReports.note,
        state: questionReports.state,
        reply: questionReports.reply,
        change: questionFixes.note,
      })
      .from(questionReports)
      .leftJoin(questionFixes, eq(questionFixes.id, questionReports.fixId))
      .where(
        and(
          inArray(questionReports.questionId, ids),
          or(eq(questionReports.state, "open"), eq(questionReports.roll, roll)),
        ),
      )
      .orderBy(asc(questionReports.createdAt)),
    heldQuestions(ids),
  ]);
  const byId = new Map(rows.map((row) => [row.question.id, row]));
  return ids.flatMap((id) => {
    const row = byId.get(id);
    if (!row) return [];
    const { question, course, right, saved } = row;
    const about = reports.filter((report) => report.questionId === id);
    const own = about.findLast((report) => report.roll === roll);
    return [
      {
        row: question,
        view: {
          id,
          version: question.version,
          kind: question.kind,
          course: { code: course.code, title: course.title },
          topic: topicName(course, question.topicKey),
          topicKey: question.topicKey,
          marks: question.marks,
          asked: askedWhere(question),
          unit: question.kind === "number" ? question.unit : null,
          body: drawFormulas(question.body, question.figures),
          choices:
            question.choices?.map((choice) =>
              drawFormulas(choice, question.figures),
            ) ?? null,
          /** How it went last time. Nothing when it was never tried. */
          right,
          saved: !!saved,
          /** A championship covers its course now, so its solution is closed. */
          held: held.has(id),
          /** Taken out of the bank. Nobody answers or reports it any more. */
          retired: question.state === "retired",
          /** What came of this student's last report. */
          answered:
            own && own.state !== "open" && !held.has(id)
              ? {
                  note: own.note,
                  fixed: own.state === "fixed",
                  reply: own.reply ?? own.change,
                }
              : null,
          reports: about
            .filter((report) => report.state === "open")
            // What others wrote may give the answer away.
            .filter((report) => report.roll === roll || !held.has(id))
            .map(({ roll: by, reason, note }) => ({
              reason,
              note,
              mine: by === roll,
            })),
        },
      },
    ];
  });
}
export type PracticeQuestion = Awaited<
  ReturnType<typeof questionViews>
>[number]["view"];

export async function loadQuestion(access: ScheduleAccess, id: string) {
  if (!z.uuid().safeParse(id).success) return null;
  const [views, open] = await Promise.all([
    questionViews(access, [id]),
    openCourses(access),
  ]);
  const view = views[0]?.view;
  return view && open.has(view.course.code) ? view : null;
}

/** Several questions to read, in the order of `ids`. */
export const loadQuestions = async (access: ScheduleAccess, ids: string[]) =>
  (await questionViews(access, ids)).map(({ view }) => view);

const MOST_FOUND = 50;

/**
 * Questions they may open that have all the words, in their text or in the name
 * of their topic. Those of `course` come first.
 */
export async function searchQuestions(
  access: ScheduleAccess,
  text: string,
  course: string,
) {
  const words = wordsIn(text);
  if (!words.length) return { found: [], more: false };
  const db = getScheduleDb();
  const codes = [...(await openCourses(access))];
  const courses = await db
    .select({ code: curriculum.code, syllabus: curriculum.syllabus })
    .from(curriculum)
    .where(inArray(curriculum.code, codes));
  const names = new Map(
    courses.flatMap((course) =>
      topicsOf(course).map(({ key, text }) => [key, text.replace(/\.$/, "")]),
    ),
  );
  const keys = [...names]
    .filter(([, name]) =>
      words.every((word) => name.toLowerCase().includes(word)),
    )
    .map(([key]) => key);
  const rows = await db
    .select({
      id: questions.id,
      body: questions.body,
      topicKey: questions.topicKey,
      course: curriculum.title,
    })
    .from(questions)
    .innerJoin(curriculum, eq(curriculum.code, questions.courseCode))
    .where(
      and(
        inUse,
        inArray(questions.courseCode, codes),
        or(hasWords(words), inArray(questions.topicKey, keys)),
      ),
    )
    .orderBy(
      desc(sql`${questions.courseCode} = ${course}`),
      desc(sql`jsonb_array_length(${questions.papers})`),
      asc(questions.id),
    )
    .limit(MOST_FOUND + 1);
  return {
    found: rows.slice(0, MOST_FOUND).map(({ body, topicKey, ...row }) => ({
      ...row,
      topic: names.get(topicKey ?? "") ?? null,
      body: gist(drawFormulas(body)),
    })),
    more: rows.length > MOST_FOUND,
  };
}

/** Finds the name of a roll number. */
export async function names() {
  const people = new Map(
    (await studentDirectory()).people.map((p) => [p.roll, p.name]),
  );
  return (roll: string) => people.get(roll) ?? roll;
}

const LATEST = 30;

export const countMistakes = async (access: ScheduleAccess) =>
  (
    await getScheduleDb()
      .select({
        count:
          sql<number>`count(distinct ${questionReports.questionId})`.mapWith(
            Number,
          ),
      })
      .from(questionReports)
      .innerJoin(questions, eq(questions.id, questionReports.questionId))
      .where(
        and(
          eq(questionReports.state, "open"),
          inUse,
          inArray(questions.courseCode, [...(await openCourses(access))]),
        ),
      )
  )[0].count;

/**
 * Reported questions they may open, and what was fixed lately. A change that
 * nobody asked for is only here for someone who could take it back.
 */
export async function loadMistakes(access: ScheduleAccess) {
  const db = getScheduleDb();
  const roll = rollOf(access);
  const [codes, managed] = await Promise.all([
    openCourses(access).then((all) => [...all]),
    questionCourses(access),
  ]);
  const own = new Set(managed.map((course) => course.code));
  const isFix = sql<boolean>`(${questionFixes.note} is not null or ${questionFixes.earns} or ${exists(
    db
      .select({ id: questionReports.id })
      .from(questionReports)
      .where(eq(questionReports.fixId, questionFixes.id)),
  )})`;
  const [open, fixes, name] = await Promise.all([
    db
      .select({
        id: questions.id,
        body: questions.body,
        code: questions.courseCode,
        course: curriculum.title,
        reasons: sql<string[]>`array_agg(distinct ${questionReports.reason})`,
        // Nobody fixes what only they reported.
        yours: sql<boolean>`bool_and(${questionReports.roll} = ${roll})`,
      })
      .from(questionReports)
      .innerJoin(questions, eq(questions.id, questionReports.questionId))
      .innerJoin(curriculum, eq(curriculum.code, questions.courseCode))
      .where(
        and(
          eq(questionReports.state, "open"),
          inUse,
          inArray(questions.courseCode, codes),
        ),
      )
      .groupBy(
        questions.id,
        questions.body,
        questions.courseCode,
        curriculum.title,
      )
      .orderBy(asc(sql`min(${questionReports.createdAt})`))
      .limit(200),
    db
      .select({
        id: questionFixes.id,
        questionId: questions.id,
        body: questions.body,
        courseCode: questions.courseCode,
        course: curriculum.title,
        roll: questionFixes.roll,
        note: questionFixes.note,
        undone: isNotNull(questionFixes.undoneAt).mapWith(Boolean),
        latest: sql<boolean>`${questionFixes.version} = ${questions.version}`,
        /** It answered a report, or says what was wrong. */
        fixed: isFix,
      })
      .from(questionFixes)
      .innerJoin(questions, eq(questions.id, questionFixes.questionId))
      .innerJoin(curriculum, eq(curriculum.code, questions.courseCode))
      .where(
        and(
          inUse,
          inArray(questions.courseCode, codes),
          or(isFix, inArray(questions.courseCode, [...own])),
        ),
      )
      .orderBy(desc(questionFixes.createdAt))
      .limit(LATEST),
    names(),
  ]);
  const held = await heldQuestions(fixes.map((fix) => fix.questionId));
  return {
    open: open.map(({ body, ...row }) => ({
      ...row,
      body: gist(drawFormulas(body)),
    })),
    fixes: fixes.map(({ body, courseCode, roll, latest, ...row }) => ({
      ...row,
      body: gist(drawFormulas(body)),
      by: name(roll),
      // What was changed may give the answer away.
      note: held.has(row.questionId) ? null : row.note,
      canUndo:
        latest &&
        !row.undone &&
        own.has(courseCode) &&
        !held.has(row.questionId),
    })),
  };
}
export type Mistakes = Awaited<ReturnType<typeof loadMistakes>>;

export async function listMocks(access: ScheduleAccess) {
  const rows = await getScheduleDb()
    .select({
      id: mockTests.id,
      title: mockTests.title,
      course: curriculum.title,
      items: mockTests.items,
      startedAt: mockTests.startedAt,
      endsAt: mockTests.endsAt,
      finishedAt: mockTests.finishedAt,
    })
    .from(mockTests)
    .innerJoin(curriculum, eq(curriculum.code, mockTests.courseCode))
    .where(eq(mockTests.roll, rollOf(access)))
    .orderBy(desc(mockTests.startedAt))
    .limit(50);
  const now = clock();
  const held = await heldQuestions([
    ...new Set(rows.flatMap(({ items }) => items.map(({ id }) => id))),
  ]);
  return rows.map(({ items, endsAt, finishedAt, ...row }) => ({
    ...row,
    count: items.length,
    running: !finishedAt && endsAt > now,
    /** Nothing while a championship covers its course. */
    marks: items.some(({ id }) => held.has(id)) ? null : total(items),
  }));
}
export type MockRow = Awaited<ReturnType<typeof listMocks>>[number];

/** The test whose time is running, if there is one. */
export async function runningMock(access: ScheduleAccess) {
  const now = clock();
  const [mock] = await getScheduleDb()
    .select({
      id: mockTests.id,
      title: mockTests.title,
      endsAt: mockTests.endsAt,
    })
    .from(mockTests)
    .where(
      and(
        eq(mockTests.roll, rollOf(access)),
        isNull(mockTests.finishedAt),
        gt(mockTests.endsAt, now),
      ),
    );
  return mock
    ? { ...mock, endsAt: mock.endsAt.getTime(), now: now.getTime() }
    : null;
}

/**
 * A student's own mock test. Answers and solutions are only part of it once
 * it is over.
 */
export async function loadMock(access: ScheduleAccess, id: string) {
  if (!z.uuid().safeParse(id).success) return null;
  const [mock] = await getScheduleDb()
    .select()
    .from(mockTests)
    .where(and(eq(mockTests.id, id), eq(mockTests.roll, rollOf(access))));
  if (!mock) return null;
  const now = clock().getTime();
  const over = !!mock.finishedAt || mock.endsAt.getTime() <= now;
  const found = await questionViews(
    access,
    mock.items.map((item) => item.id),
  );
  return {
    id,
    roll: mock.roll,
    title: mock.title,
    courseCode: mock.courseCode,
    over,
    /** It ran out of time and still has to be marked. */
    unmarked: over && !mock.finishedAt,
    endsAt: mock.endsAt.getTime(),
    now,
    /** Nothing while a championship covers its course. */
    marks: found.some(({ view }) => view.held) ? null : total(mock.items),
    questions: found.map(({ row, view }) => {
      const at = mock.items.findIndex((item) => item.id === row.id);
      const item = mock.items[at];
      // Tonight's championship keeps its marks and solutions closed.
      const open = over && !view.held;
      return {
        ...view,
        /** Its place in the test, which is how it is answered. */
        n: at + 1,
        outOf: item.outOf,
        answer: item.answer,
        got: open ? item.got : null,
        correct: open ? isRight(row, item.answer) : null,
        solution: open ? solutionOf(row) : null,
      };
    }),
  };
}
export type Mock = NonNullable<Awaited<ReturnType<typeof loadMock>>>;

/** Answers to what a student reported, for the bell. */
export async function reportNews(roll: string, since: Date) {
  const rows = await getScheduleDb()
    .select({
      id: questionReports.id,
      questionId: questionReports.questionId,
      course: curriculum.title,
      state: questionReports.state,
      reply: questionReports.reply,
      at: questionReports.closedAt,
    })
    .from(questionReports)
    .innerJoin(questions, eq(questions.id, questionReports.questionId))
    .innerJoin(curriculum, eq(curriculum.code, questions.courseCode))
    .where(
      and(eq(questionReports.roll, roll), gt(questionReports.closedAt, since)),
    );
  return rows.flatMap(({ state, at, ...row }) =>
    state === "open" || !at ? [] : [{ ...row, state, at: at.getTime() }],
  );
}

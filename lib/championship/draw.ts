import { calendarFinals } from "@/lib/schedule/calendar";
import { addDays, classTestTimeRange } from "@/lib/schedule/dates";
import { visibleTests } from "@/lib/schedule/overview";
import type { SemesterData } from "@/lib/schedule/types";
import { LOOK_AHEAD_DAYS, PAPER_SIZE } from "./rules";

/** Something to ask about. No topics means the whole course. */
export type Target = { course: string; topics: string[] };
export type Candidate = {
  id: string;
  course: string;
  topicKey: string | null;
  checked: boolean;
  /** The last Friday this series had it. */
  usedOn: string | null;
};

/** The exams students can see in the two weeks after a Friday, nearest first. */
export function examTargets(data: SemesterData, friday: string): Target[] {
  const last = addDays(friday, LOOK_AHEAD_DAYS);
  return [
    ...visibleTests(data).map((test) => ({
      courseId: test.courseId,
      topics: test.topicKeys ?? [],
      date: test.state === "confirmed" ? test.confirmedDate : null,
      time: classTestTimeRange(test)?.startTime ?? "",
    })),
    ...calendarFinals(data, false).map((exam) => ({
      courseId: exam.courseId,
      topics: [],
      date: exam.examDate,
      time: exam.startTime,
    })),
  ]
    .flatMap(({ courseId, date, ...exam }) => {
      // Only theories have questions.
      const course = data.courses.find(
        ({ id, type }) => id === courseId && type === "theory",
      );
      return course && date && date > friday && date <= last
        ? [{ ...exam, date, course: course.code }]
        : [];
    })
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
    .map(({ course, topics }) => ({ course, topics }));
}

const isAbout = ({ topics }: Target, { topicKey }: Candidate) =>
  !topics.length || (topicKey !== null && topics.includes(topicKey));

/**
 * Chooses the paper. The targets take turns. Each one gives what it is about
 * first, then the rest of its course, and the others go on when it runs out.
 * What the series has not had comes first, and checked questions before new.
 */
export function drawPaper(
  targets: Target[],
  pool: Candidate[],
  random: () => number = Math.random,
) {
  const sorted = pool
    .map((question) => ({ question, luck: random() }))
    .sort(
      (a, b) =>
        (a.question.usedOn ?? "").localeCompare(b.question.usedOn ?? "") ||
        Number(b.question.checked) - Number(a.question.checked) ||
        a.luck - b.luck,
    )
    .map(({ question }) => question);
  const lines = targets.map((target) => {
    const course = sorted.filter(({ course }) => course === target.course);
    return [
      ...course.filter((question) => isAbout(target, question)),
      ...course.filter((question) => !isAbout(target, question)),
    ];
  });
  const paper = new Set<Candidate>();
  let went = -1;
  while (paper.size < PAPER_SIZE && paper.size > went) {
    went = paper.size;
    for (const line of lines) {
      const next = line.find((question) => !paper.has(question));
      if (next && paper.size < PAPER_SIZE) paper.add(next);
    }
  }
  return [...paper];
}

/**
 * What a paper is about, for students to practise. Only what it has questions
 * on: a course without any, or a topic without any, can't come up.
 */
export function coversOf(
  targets: Target[],
  pool: Candidate[],
  paper: Candidate[],
  names: ReadonlyMap<string, string>,
): Target[] {
  const courses = [...new Set(targets.map(({ course }) => course))];
  return courses
    .filter((course) => paper.some((question) => question.course === course))
    .map((course) => {
      const own = targets.filter((target) => target.course === course);
      const whole = own.some(({ topics }) => !topics.length);
      const keys = new Set(
        pool
          .filter((question) => question.course === course)
          .map(({ topicKey }) => topicKey),
      );
      const topics = whole
        ? []
        : [...new Set(own.flatMap(({ topics }) => topics))].flatMap((key) => {
            const name = names.get(key);
            return keys.has(key) && name ? [name] : [];
          });
      return { course, topics };
    });
}

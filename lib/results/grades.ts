import { RUET_GRADES } from "@/constants";
import { codeKey } from "@/lib/schedule/names";
import { levels } from "@/lib/schedule/topics";

/** The grade a student got in each course of one semester, by course code. */
export type Grades = Record<string, string>;
export type GradeCourse = {
  code: string;
  level: string;
  title: string;
  credits: number;
  elective: boolean;
};

/**
 * Counts each course with the credits it had in the series' own semester, so
 * a later change of the shared curriculum leaves old results alone. `taken`
 * has the latest semester first, for a course that was taken twice.
 */
export function ownCredits(
  courses: GradeCourse[],
  taken: { code: string; credits: string | null }[],
) {
  const credits = new Map<string, number>();
  for (const course of taken) {
    const key = codeKey(course.code);
    if (course.credits && !credits.has(key))
      credits.set(key, Number(course.credits));
  }
  return courses.map((course) => ({
    ...course,
    credits: credits.get(codeKey(course.code)) ?? course.credits,
  }));
}

const points = new Map(RUET_GRADES.map(({ letter, gpa }) => [letter, gpa]));
export const letters = RUET_GRADES.map(({ letter }) => letter);

type Sum = { credits: number; points: number };

/** Credits and points of the graded courses. An F adds credits and no points. */
function addUp(courses: GradeCourse[], grades: Grades): Sum {
  const sum = { credits: 0, points: 0 };
  for (const { code, credits } of courses) {
    const point = points.get(grades[code]);
    if (point === undefined) continue;
    sum.credits += credits;
    sum.points += credits * point;
  }
  return sum;
}

/**
 * An average in hundredths, so 3.52 is 352 and can be compared exactly. The
 * small extra keeps a true half, such as 3.625, from rounding down.
 */
const average = ({ credits, points }: Sum) =>
  credits ? Math.round((points / credits) * 100 + 1e-9) : null;

export const gpaOf = (courses: GradeCourse[], grades: Grades) =>
  average(addUp(courses, grades));

export const showGpa = (hundredths: number) => (hundredths / 100).toFixed(2);

/** What is still wrong with one semester's grades, or nothing. */
export function gradesIssue(courses: GradeCourse[], grades: Grades) {
  if (!courses.length) return "This semester has no courses yet.";
  const known = new Set(courses.map((course) => course.code));
  for (const [code, letter] of Object.entries(grades))
    if (!known.has(code) || !points.has(letter))
      return "Choose a grade from the list for each course.";
  const missing = courses.find((c) => !c.elective && !grades[c.code]);
  if (missing) return "Choose a grade for " + missing.title + ".";
  const electives = courses.filter((course) => course.elective);
  if (electives.length && electives.filter((c) => grades[c.code]).length !== 1)
    return "Choose your optional course and its grade.";
}

/** The most XP there is: a rise, and a little more for a bigger one. */
export const CG_RISE_XP = 2000;
const XP_PER_HUNDREDTH = 20;
const MOST_EXTRA_XP = 1000;

/** What a semester pays. A perfect 4.00 can't rise, so keeping it counts. */
export function cgXp(before: number, after: number) {
  if (after < before || (after === before && after < 400)) return 0;
  return (
    CG_RISE_XP + Math.min(MOST_EXTRA_XP, XP_PER_HUNDREDTH * (after - before))
  );
}

/**
 * The GPA of each saved semester and the CGPA after it, oldest first. The
 * first semester has nothing to rise from, and a gap in between hides whether
 * the CGPA rose, so neither pays.
 */
export function results(
  courses: GradeCourse[],
  saved: ReadonlyMap<string, Grades>,
) {
  const all: Sum = { credits: 0, points: 0 };
  let before: number | null = null;
  let whole = true;
  return levels.flatMap((level) => {
    const grades = saved.get(level);
    const sum =
      grades &&
      addUp(
        courses.filter((course) => course.level === level),
        grades,
      );
    const gpa = sum ? average(sum) : null;
    if (!sum || gpa === null) {
      whole = false;
      return [];
    }
    all.credits += sum.credits;
    all.points += sum.points;
    const cgpa = average(all)!;
    const xp = whole && before !== null ? cgXp(before, cgpa) : 0;
    before = cgpa;
    return [{ level, gpa, cgpa, xp }];
  });
}

/**
 * How many semesters a series has finished. The one it is in counts once its
 * last exam is over. A series that isn't set up in the app could be anywhere,
 * so its students decide for themselves.
 */
export function finishedLevels(
  semesters: { level: string; state: string }[],
  lastExam: string | null,
  today: string,
) {
  if (!semesters.length) return levels.length;
  const active = semesters.find((semester) => semester.state === "active");
  if (active)
    return (
      levels.indexOf(active.level) + (lastExam && lastExam < today ? 1 : 0)
    );
  return Math.max(...semesters.map(({ level }) => levels.indexOf(level) + 1));
}

import Link from "next/link";
import PageHeader from "@/components/shared/page-header";
import { getScheduleDb } from "@/db";
import { loadDegree, savedResults } from "@/lib/results/data";
import { results, showGpa } from "@/lib/results/grades";
import { getScheduleAccess } from "@/lib/schedule/access";
import { counted } from "@/lib/schedule/names";
import { levels } from "@/lib/schedule/topics";
import { requireStudent } from "@/lib/student-session";
import ResultSheet from "./result-sheet";

export const metadata = { title: "All semesters" };

export default async function SemestersPage() {
  await requireStudent();
  const access = await getScheduleAccess();
  if (!access) return null;
  const [{ courses, finished, current }, saved] = await Promise.all([
    loadDegree(access),
    savedResults(getScheduleDb(), access.studentId.slice(8)),
  ]);
  const grades = new Map(saved.map((row) => [row.level, row.grades]));
  const rows = results(courses, grades);
  const cgpa = rows.at(-1)?.cgpa;
  const missing = finished.filter((level) => !grades.has(level)).length;
  return (
    <div className="mx-auto flex max-w-[70rem] flex-col gap-8">
      <PageHeader
        title={
          cgpa === undefined
            ? "Eight semesters"
            : `Your CGPA is ${showGpa(cgpa)}`
        }
        detail={
          cgpa === undefined
            ? "Add the results of the ones you finished to see your CGPA. Only you can see them."
            : (missing
                ? `${missing} finished ${missing === 1 ? "semester has" : "semesters have"} no results yet. `
                : "") + "Only you can see your results."
        }
      />
      <ul className="border-line divide-line divide-y border-y">
        {levels.map((level) => {
          const list = courses.filter((course) => course.level === level);
          const row = rows.find((result) => result.level === level);
          const over = finished.includes(level);
          return (
            <li
              key={level}
              data-guide="semester-row"
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-3 py-4 sm:grid-cols-[minmax(0,1fr)_6rem_6rem_9rem]"
            >
              <Link
                href={"/dashboard/theories?level=" + level}
                className="group min-w-0"
              >
                <span className="block text-base font-semibold group-hover:underline group-hover:underline-offset-4">
                  Semester {level}
                </span>
                <span className="text-muted-foreground block text-sm tabular-nums">
                  {summary(list)}
                </span>
              </Link>
              {row ? (
                <dl className="col-span-2 row-start-2 flex gap-x-8 sm:contents">
                  {figure("GPA", row.gpa)}
                  {figure("CGPA", row.cgpa)}
                </dl>
              ) : (
                <span className="text-muted-foreground col-span-2 row-start-2 text-sm empty:hidden sm:col-start-2 sm:row-start-1">
                  {over ? "No results yet" : null}
                </span>
              )}
              <span className="flex justify-end sm:col-start-4">
                {over ? (
                  <ResultSheet
                    level={level}
                    courses={list}
                    saved={grades.get(level)}
                  />
                ) : (
                  <span className="text-muted-foreground text-sm">
                    {level === current ? "Current" : "Later"}
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** How much there is to study. Only one of the optional courses is taken. */
function summary(courses: { credits: number; elective: boolean }[]) {
  const optional = courses.find((course) => course.elective);
  const taken = courses.filter((course) => !course.elective);
  if (optional) taken.push(optional);
  if (!taken.length) return "No courses yet";
  const credits = taken.reduce((sum, course) => sum + course.credits, 0);
  return `${counted(taken.length, "course")} · ${counted(credits, "credit")}`;
}

function figure(label: string, value: number) {
  return (
    <div className="flex items-baseline gap-2 tabular-nums sm:flex-col sm:gap-0">
      <dt className="text-muted-foreground text-sm">{label}</dt>
      <dd className="text-base font-semibold">{showGpa(value)}</dd>
    </div>
  );
}

import Today from "@/components/dashboard/today";
import { championshipToday } from "@/lib/championship/plan";
import { clock } from "@/lib/clock";
import { focusDays } from "@/lib/focus/data";
import { loadSteps } from "@/lib/lessons/data";
import { askedInTests, whereToLearn } from "@/lib/lessons/topics";
import { practiceCourses } from "@/lib/questions/practice";
import { getScheduleAccess } from "@/lib/schedule/access";
import { teachingWeekStarts } from "@/lib/schedule/calendar";
import {
  formatDateLabel,
  todayInDhaka,
  weekStartFor,
} from "@/lib/schedule/dates";
import { buildMachine } from "@/lib/schedule/machines";
import { overview } from "@/lib/schedule/overview";
import { preloadOwnSemesters } from "@/lib/schedule/page-data";
import {
  getLearnedTopics,
  getSemesterOptions,
  loadSemesterData,
  semesterCourseIds,
} from "@/lib/schedule/queries";
import { planToday } from "@/lib/schedule/today";
import { requireStudent } from "@/lib/student-session";

// The name of the site is only added to the pages below this one.
export const metadata = { title: { absolute: "Today | Mechowarts" } };

export default async function DashboardPage() {
  await requireStudent();
  await preloadOwnSemesters();
  const access = await getScheduleAccess();
  if (!access) return null;
  const roll = access.studentId.slice(8);
  const now = clock();
  const today = todayInDhaka(now);
  const [semester, days, bank, steps] = await Promise.all([
    loadSemester(access),
    focusDays(roll, now),
    practiceCourses(access),
    loadSteps(access),
  ]);
  const questions = new Map(bank.map((course) => [course.code, course.count]));
  const data = semester?.data ?? null;
  const championship = await championshipToday(data, roll, now);
  const learned = semester?.learned ?? new Map<string, Set<string>>();
  const { group, agenda, next, classes } = overview(data, roll, today);
  const week = data
    ? teachingWeekStarts(data).indexOf(weekStartFor(today)) + 1
    : 0;

  return (
    <Today
      eyebrow={formatDateLabel(today) + (week ? ", teaching week " + week : "")}
      plan={planToday({
        data,
        learned,
        agenda,
        next,
        questions,
        learnAt: (course, topic) => whereToLearn(course, topic, steps),
        asked: (course, topic) => askedInTests(course, topic, steps),
        over: semester?.over,
        now: now.getTime(),
      })}
      today={today}
      agenda={championship ? [...agenda, championship] : agenda}
      next={next}
      serverNow={now.getTime()}
      calendar={"/dashboard/schedule/class-routine?group=" + group + "&week="}
      empty={
        !data
          ? `Your classes will appear when your ${semester?.over ? "next " : ""}semester starts.`
          : !data.semester.routinePublishedAt
            ? "Your timetable has not been published yet."
            : "No classes or exams today."
      }
      days={days}
      machine={data && buildMachine(data, learned, classes, now)}
    />
  );
}

async function loadSemester(
  access: NonNullable<Awaited<ReturnType<typeof getScheduleAccess>>>,
) {
  if (!access.ownSeriesConfigured) return null;
  const options = await getSemesterOptions(access.ownSeries, false);
  const active = options.find((s) => s.state === "active");
  // Without drafts, the first one is the last that ended.
  if (!active) return { data: null, over: options[0]?.level };
  const [data, learned] = await Promise.all([
    loadSemesterData(active, access.studentId, true, true, true),
    getLearnedTopics(semesterCourseIds(active.id), access.studentId),
  ]);
  return { data, learned };
}

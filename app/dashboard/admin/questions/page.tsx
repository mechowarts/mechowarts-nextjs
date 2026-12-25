import NoAccess from "@/components/dashboard/no-access";
import EmptyNote from "@/components/shared/empty-note";
import { requireStudent } from "@/lib/student-session";
import { getScheduleAccess } from "@/lib/schedule/access";
import {
  countQuestions,
  listQuestions,
  questionCourses,
  topicsOf,
  type QuestionState,
} from "@/lib/questions/data";
import QuestionBank from "./bank";

export const metadata = { title: "Questions" };

export default async function QuestionsPage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string; state?: string; most?: string }>;
}) {
  await requireStudent();
  const access = await getScheduleAccess();
  if (!access || (!access.isAdmin && !access.contentSeries.length))
    return <NoAccess />;
  const [courses, asked] = await Promise.all([
    questionCourses(access),
    searchParams,
  ]);
  if (!courses.length)
    return (
      <EmptyNote level="h1" title="No courses yet">
        Questions belong to the theory courses of your series. They appear here
        once a semester is set up.
      </EmptyNote>
    );
  const counts = await countQuestions(courses.map((c) => c.code));
  const course =
    courses.find((c) => c.code === asked.course) ??
    courses.find((c) => counts.some((row) => row.code === c.code)) ??
    courses[0];
  const count = { draft: 0, checked: 0, retired: 0 };
  for (const row of counts)
    if (row.code === course.code) count[row.state] = row.count;
  const state: QuestionState =
    asked.state && asked.state in count
      ? (asked.state as QuestionState)
      : count.draft
        ? "draft"
        : "checked";
  const questions = await listQuestions(
    course,
    state,
    access.studentId.slice(8),
    // Drawing hundreds of formulas at once makes a slow page.
    Math.min(600, Math.max(60, Number(asked.most) || 60)),
  );
  return (
    <QuestionBank
      key={course.code + state}
      courses={courses.map(({ code, title }) => ({ code, title }))}
      course={course.code}
      topics={topicsOf(course)}
      count={count}
      state={state}
      questions={questions}
    />
  );
}

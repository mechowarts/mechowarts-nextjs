import Link from "next/link";
import NoAccess from "@/components/dashboard/no-access";
import EmptyNote from "@/components/shared/empty-note";
import { Button } from "@/components/ui/button";
import { requireStudent } from "@/lib/student-session";
import { getScheduleAccess } from "@/lib/schedule/access";
import { questionCourses, topicsOf } from "@/lib/questions/data";
import {
  bankQuestions,
  bankSizes,
  courseOf,
  findInBank,
  type BankList,
} from "@/lib/questions/manage";
import { manageHref, QUESTIONS } from "@/lib/questions/marking";
import QuestionBank from "./bank";

export const metadata = { title: "Questions" };

type Params = {
  course?: string;
  /** The list that is open. */
  state?: string;
  topic?: string;
  kind?: string;
  q?: string;
  most?: string;
  /** A question to open, from a link to it. */
  question?: string;
};

export default async function QuestionsPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  await requireStudent();
  const access = await getScheduleAccess();
  if (!access || (!access.isAdmin && !access.contentSeries.length))
    return (
      <NoAccess
        title="This page is for representatives and content managers"
        href={QUESTIONS}
        link="Open the question bank"
      >
        They look after the questions of their courses. If you find a mistake,
        report it in the question bank.
      </NoAccess>
    );
  const [courses, asked] = await Promise.all([
    questionCourses(access),
    searchParams,
  ]);
  if (!courses.length)
    return (
      <EmptyNote level="h1" title="No courses yet">
        Questions belong to the theory courses of your series. They appear here
        once a semester has started.
      </EmptyNote>
    );
  const [sizes, linked] = await Promise.all([
    bankSizes(courses.map((c) => c.code)),
    asked.question ? courseOf(asked.question) : null,
  ]);
  const code = asked.question ? linked : asked.course;
  const course = code
    ? courses.find((c) => c.code === code)
    : // Where there is something to do, or something at all.
      (courses.find((c) =>
        sizes.some((s) => s.code === c.code && s.reported),
      ) ??
      courses.find((c) => sizes.some((s) => s.code === c.code)) ??
      courses[0]);
  if (!course || (asked.question && !linked))
    return (
      <EmptyNote
        level="h1"
        title={
          code ? `You don’t look after ${code}` : "That question was not found"
        }
        action={
          <Button asChild>
            <Link href={manageHref({})}>See your questions</Link>
          </Button>
        }
      >
        {code
          ? "You can change the questions of the theory courses your series has had."
          : "The link may be old, or part of it is missing."}
      </EmptyNote>
    );
  const filters = {
    topic: asked.topic,
    kind: asked.kind,
    text: asked.q?.trim().slice(0, 80),
  };
  const { ready, topics, lists } = await findInBank(course, filters);
  const names = Object.keys(lists) as BankList[];
  const list =
    names.find((name) =>
      asked.question
        ? name !== "reported" && lists[name].includes(asked.question)
        : name === asked.state,
    ) ??
    names.find((name) => lists[name].length) ??
    "draft";
  // Drawing hundreds of formulas at once makes a slow page.
  const most = Math.min(600, Math.max(60, Number(asked.most) || 60));
  const [questions, [opened]] = await Promise.all([
    bankQuestions(access, course, lists[list].slice(0, most)),
    bankQuestions(access, course, asked.question ? [asked.question] : []),
  ]);
  return (
    <QuestionBank
      key={course.code + (asked.question ?? "")}
      courses={courses.map(({ code, title, level }) => ({
        code,
        title,
        level,
      }))}
      course={course.code}
      topics={topicsOf(course)}
      used={topics}
      ready={ready}
      count={{
        reported: lists.reported.length,
        draft: lists.draft.length,
        checked: lists.checked.length,
        retired: lists.retired.length,
      }}
      list={list}
      filters={filters}
      questions={questions}
      opened={opened}
      reported={sizes
        .filter((size) => size.reported)
        .map(({ code, title, reported }) => ({ code, title, count: reported }))}
    />
  );
}

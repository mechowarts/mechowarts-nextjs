import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import EmptyNote from "@/components/shared/empty-note";
import ListRow, { ListSection } from "@/components/shared/list-row";
import PageHeader from "@/components/shared/page-header";
import ProgressTrack from "@/components/shared/progress-track";
import ViewLinks from "@/components/shared/view-links";
import { Button } from "@/components/ui/button";
import {
  examName,
  FIX_XP,
  questionsHref,
  REPORT_XP,
  testHref,
} from "@/lib/questions/marking";
import { finishMock } from "@/lib/questions/mock";
import {
  countMistakes,
  courseQuestions,
  inPaper,
  listMocks,
  loadMistakes,
  loadMock,
  loadQuestion,
  paperId,
  papersOf,
  practiceCourses,
  topicId,
  type MockRow,
} from "@/lib/questions/practice";
import { getScheduleAccess, type ScheduleAccess } from "@/lib/schedule/access";
import { formatShortDate, todayInDhaka } from "@/lib/schedule/dates";
import { pickSemester } from "@/lib/schedule/page-data";
import { getSemesterOptions } from "@/lib/schedule/queries";
import { requireStudent } from "@/lib/student-session";
import CoursePicker from "./course-picker";
import MistakeList from "./mistakes";
import QuestionCard from "./question-card";
import StartTest from "./start-test";
import TestPaper from "./test-paper";
import TestResult from "./test-result";

export const metadata = { title: "Questions" };

type Params = {
  course?: string;
  view?: string;
  topic?: string;
  paper?: string;
  n?: string;
  question?: string;
  test?: string;
};

export default async function QuestionsPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  await requireStudent();
  const [access, params] = await Promise.all([
    getScheduleAccess(),
    searchParams,
  ]);
  if (!access) return null;
  return (
    <div className="mx-auto flex max-w-[70rem] flex-col gap-8">
      {params.test ? (
        <Test access={access} id={params.test} />
      ) : params.question ? (
        <OneQuestion access={access} id={params.question} />
      ) : params.topic || params.paper || params.view === "all" ? (
        <Practice access={access} params={params} />
      ) : (
        <Bank access={access} params={params} />
      )}
    </div>
  );
}

function Back({ href, children }: { href: string; children: string }) {
  return (
    <Link
      href={href}
      className="text-action flex min-h-11 items-center gap-2 self-start text-base hover:underline"
    >
      <ArrowLeft aria-hidden className="size-5" /> {children}
    </Link>
  );
}

const Gone = () => (
  <EmptyNote
    level="h1"
    title="There is nothing here any more"
    action={
      <Button asChild>
        <Link href={questionsHref({})}>See all questions</Link>
      </Button>
    }
  >
    It may have been taken out of the question bank.
  </EmptyNote>
);

async function Test({ access, id }: { access: ScheduleAccess; id: string }) {
  let test = await loadMock(access, id);
  if (test?.unmarked) {
    await finishMock(id);
    test = await loadMock(access, id);
  }
  if (!test) return <Gone />;
  return test.over ? (
    <>
      <Back href={questionsHref({ course: test.courseCode, view: "tests" })}>
        My tests
      </Back>
      <TestResult test={test} />
    </>
  ) : (
    <TestPaper key={id} test={test} />
  );
}

async function OneQuestion({
  access,
  id,
}: {
  access: ScheduleAccess;
  id: string;
}) {
  const question = await loadQuestion(access, id);
  if (!question) return <Gone />;
  return (
    <>
      <Back href={questionsHref({ course: question.course.code })}>
        {question.course.title}
      </Back>
      <h1 className="sr-only">Question</h1>
      <QuestionCard key={id + question.version} question={question} alone />
    </>
  );
}

/** One question after another, from a topic, a paper or a whole course. */
async function Practice({
  access,
  params: { course = "", topic, paper, n },
}: {
  access: ScheduleAccess;
  params: Params;
}) {
  const { title, topics, rows } = await courseQuestions(access, course);
  const chosen = topics.find((t) => topicId(t.key) === topic);
  const known = new Set(topics.map((t) => t.key));
  const list = paper
    ? inPaper(rows, paper)
    : topic === "other"
      ? rows.filter((row) => !row.topicKey || !known.has(row.topicKey))
      : topic
        ? rows.filter((row) => chosen && row.topicKey === chosen.key)
        : rows;
  if (!list.length) return <Gone />;
  const step = (to: number) =>
    questionsHref({
      course,
      topic,
      paper,
      view: topic || paper ? undefined : "all",
      n: to + 1,
    });
  const at = Math.min(list.length, Math.max(1, Math.trunc(Number(n)) || 1)) - 1;
  const question = await loadQuestion(access, list[at].id);
  if (!question) return <Gone />;
  const page = paper && papersOf(rows).find((p) => paperId(p) === paper);
  const name = page
    ? `${examName(page.exam)} ${page.year}`
    : topic === "other"
      ? "Other questions"
      : (chosen?.text.replace(/\.$/, "") ?? "All questions");
  return (
    <>
      <div className="grid gap-4">
        <Back href={questionsHref({ course, view: paper && "papers" })}>
          {title}
        </Back>
        <div className="flex items-end justify-between gap-6">
          <h1 className="text-section min-w-0 wrap-anywhere">{name}</h1>
          <p className="text-muted-foreground shrink-0 text-base tabular-nums">
            {at + 1} of {list.length}
          </p>
        </div>
        <ProgressTrack plain done={at + 1} total={list.length} />
      </div>
      <QuestionCard
        key={question.id + question.version}
        question={question}
        next={at + 1 < list.length ? step(at + 1) : undefined}
      />
      <nav
        aria-label="Questions"
        className="border-line flex justify-between gap-4 border-t pt-4"
      >
        {at > 0 ? (
          <Button asChild variant="ghost">
            <Link href={step(at - 1)}>
              <ArrowLeft aria-hidden /> Previous
            </Link>
          </Button>
        ) : (
          <span />
        )}
        {at + 1 < list.length && (
          <Button asChild variant="ghost">
            <Link href={step(at + 1)}>
              Next <ArrowRight aria-hidden />
            </Link>
          </Button>
        )}
      </nav>
    </>
  );
}

async function Bank({
  access,
  params,
}: {
  access: ScheduleAccess;
  params: Params;
}) {
  const [courses, semesters, wrong] = await Promise.all([
    practiceCourses(),
    getSemesterOptions(access.ownSeries, false),
    countMistakes(),
  ]);
  const level = pickSemester(semesters, undefined)?.level;
  const course =
    courses.find((c) => c.code === params.course) ??
    courses.find((c) => c.level === level) ??
    courses[0];
  if (!course)
    return (
      <EmptyNote level="h1" title="No questions yet">
        They appear here once someone adds them.
      </EmptyNote>
    );
  const { code } = course;
  const view = ["papers", "mistakes", "tests"].includes(params.view ?? "")
    ? params.view
    : undefined;
  const [{ topics, rows }, mistakes, tests] = await Promise.all([
    courseQuestions(access, code),
    view === "mistakes" ? loadMistakes(access) : null,
    view === "tests" ? listMocks(access) : null,
  ]);
  const papers = papersOf(rows);
  const tried = rows.filter((row) => row.right !== null).length;
  const quick = rows.filter((row) => row.kind !== "written").length;
  const known = new Set(topics.map((topic) => topic.key));
  const lists = [
    ...topics.map(({ key, text, chapter }) => ({
      id: topicId(key),
      name: text.replace(/\.$/, ""),
      chapter,
      rows: rows.filter((row) => row.topicKey === key),
    })),
    {
      id: "other",
      name: "Other questions",
      chapter: "Everything else",
      rows: rows.filter((row) => !row.topicKey || !known.has(row.topicKey)),
    },
  ].filter((topic) => topic.rows.length);
  return (
    <>
      <CoursePicker courses={courses} course={code} view={view} />
      <PageHeader
        eyebrow="Beta"
        title={`${rows.length} questions on ${course.title}`}
        detail={
          (tried ? `You have tried ${tried}. ` : "") +
          `Some answers may still be wrong. Report one and you earn ${REPORT_XP} XP once it is fixed. Fix one and you earn ${FIX_XP}.`
        }
        actions={
          <>
            <StartTest
              key={code}
              course={code}
              quick={quick}
              written={rows.length - quick}
              topics={[
                ...new Set(
                  topics
                    .filter(({ key }) =>
                      rows.some((row) => row.topicKey === key),
                    )
                    .map(({ text }) => text),
                ),
              ]}
              papers={papers
                .filter((paper) => paper.exam === "final")
                .map((paper) => ({
                  id: paperId(paper),
                  name: `${examName(paper.exam)} ${paper.year}`,
                }))}
            />
            <Button asChild>
              <Link
                href={questionsHref({
                  course: code,
                  view: "all",
                  n: goOn(rows),
                })}
                data-guide="practise"
              >
                {tried ? "Keep practising" : "Start practising"}
              </Link>
            </Button>
          </>
        }
      />
      <div className="no-scrollbar -mx-4.5 overflow-x-auto px-4.5 whitespace-nowrap lg:mx-0 lg:px-0">
        <ViewLinks
          label="Question bank"
          guide="question-views"
          links={[
            { label: "Topics", href: {}, open: !view },
            {
              label: "Past papers",
              href: { view: "papers" },
              open: view === "papers",
            },
            {
              label: wrong ? `Mistakes ${wrong}` : "Mistakes",
              href: { view: "mistakes" },
              open: view === "mistakes",
            },
            {
              label: "My tests",
              href: { view: "tests" },
              open: view === "tests",
            },
          ].map((link) => ({
            ...link,
            href: questionsHref({ course: code, ...link.href }),
          }))}
        />
      </div>
      {!view &&
        [...new Set(lists.map((topic) => topic.chapter))].map((chapter) => (
          <ListSection key={chapter} title={chapter}>
            {lists
              .filter((topic) => topic.chapter === chapter)
              .map((topic) => (
                <ListRow
                  key={topic.id}
                  guide="question-topic"
                  href={questionsHref({
                    course: code,
                    topic: topic.id,
                    n: goOn(topic.rows),
                  })}
                  title={topic.name}
                  detail={many(topic.rows.length)}
                  aside={<Tried rows={topic.rows} />}
                />
              ))}
          </ListSection>
        ))}
      {view === "papers" &&
        (["final", "ct"] as const).map((exam) => {
          const shown = papers.filter((paper) => paper.exam === exam);
          return (
            !!shown.length && (
              <ListSection
                key={exam}
                title={exam === "final" ? "Semester finals" : "Class tests"}
              >
                {shown.map((paper) => (
                  <ListRow
                    key={paperId(paper)}
                    href={questionsHref({
                      course: code,
                      paper: paperId(paper),
                      n: goOn(inPaper(rows, paperId(paper))),
                    })}
                    title={String(paper.year)}
                    detail={many(paper.count)}
                    aside={paper.tried ? `${paper.tried} tried` : ""}
                  />
                ))}
              </ListSection>
            )
          );
        })}
      {mistakes && <MistakeList {...mistakes} />}
      {tests && <Tests rows={tests} />}
    </>
  );
}

/** Where to go on in a list: at its first new question. */
const goOn = (rows: { right: boolean | null }[]) =>
  Math.max(
    0,
    rows.findIndex((row) => row.right === null),
  ) + 1;

const many = (count: number) =>
  count === 1 ? "1 question" : count + " questions";

function Tried({ rows }: { rows: { right: boolean | null }[] }) {
  const tried = rows.filter((row) => row.right !== null).length;
  if (!tried) return null;
  const right = rows.filter((row) => row.right).length;
  return (
    <>
      <span className="block font-semibold">{tried} tried</span>
      <span className="text-muted-foreground">{right} right</span>
    </>
  );
}

function Tests({ rows }: { rows: MockRow[] }) {
  if (!rows.length)
    return (
      <p className="text-muted-foreground max-w-prose text-base">
        Your tests are kept here with their marks. Only you see them.
      </p>
    );
  return (
    <ul className="border-line divide-line divide-y border-y">
      {rows.map(({ id, title, course, count, startedAt, running, marks }) => (
        <ListRow
          key={id}
          href={testHref(id)}
          title={title}
          detail={`${course} · ${many(count)} · ${formatShortDate(todayInDhaka(startedAt))}`}
          aside={
            running ? (
              <span className="text-action font-semibold">Still open</span>
            ) : (
              <>
                <span className="block font-semibold">
                  {marks.got} out of {marks.outOf}
                </span>
                {!!marks.left && (
                  <span className="text-muted-foreground">
                    {marks.left} to mark
                  </span>
                )}
              </>
            )
          }
        />
      ))}
    </ul>
  );
}

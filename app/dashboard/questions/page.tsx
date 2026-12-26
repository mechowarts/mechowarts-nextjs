import Form from "next/form";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Search as SearchIcon } from "lucide-react";
import EmptyNote from "@/components/shared/empty-note";
import ListRow, { ListSection } from "@/components/shared/list-row";
import PageHeader from "@/components/shared/page-header";
import ProgressTrack from "@/components/shared/progress-track";
import ViewLinks from "@/components/shared/view-links";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  examName,
  FIX_XP,
  MOST_READ,
  QUESTIONS,
  questionsHref,
  REPORT_XP,
  testHref,
} from "@/lib/questions/marking";
import { finishMock } from "@/lib/questions/mock";
import {
  countMistakes,
  courseQuestions,
  inPaper,
  isQuick,
  listMocks,
  loadMistakes,
  loadMock,
  loadQuestion,
  loadQuestions,
  paperId,
  papersOf,
  pickRows,
  practiceCourses,
  runningMock,
  searchQuestions,
  topicId,
  type MockRow,
} from "@/lib/questions/practice";
import { getScheduleAccess, type ScheduleAccess } from "@/lib/schedule/access";
import { formatShortDate, todayInDhaka } from "@/lib/schedule/dates";
import { requireStudent } from "@/lib/student-session";
import CoursePicker from "./course-picker";
import Gist from "./gist";
import MistakeList from "./mistakes";
import QuestionCard, { RetiredQuestion } from "./question-card";
import ReadList from "./read-list";
import RunningTest from "./running-test";
import StartTest from "./start-test";
import TestPaper from "./test-paper";
import TestResult from "./test-result";

export const metadata = { title: "Question bank" };

type Params = {
  course?: string;
  view?: string;
  topic?: string;
  paper?: string;
  /** Which one, when they come one at a time. */
  n?: string;
  /** Which page, when all of them are read under each other. */
  read?: string;
  kind?: string;
  /** When a list was opened that gets shorter while it is worked on. */
  since?: string;
  q?: string;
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
  const running = params.test ? null : await runningMock(access);
  return (
    <div className="mx-auto flex max-w-[70rem] flex-col gap-8">
      {running && <RunningTest key={running.id} {...running} />}
      {params.test ? (
        <Test access={access} id={params.test} />
      ) : params.question ? (
        <OneQuestion access={access} id={params.question} />
      ) : params.q?.trim() ? (
        <Found
          access={access}
          course={params.course}
          text={params.q.trim().slice(0, 80)}
        />
      ) : params.topic || params.paper || lists[params.view ?? ""] ? (
        <Practice access={access} params={params} />
      ) : (
        <Bank access={access} params={params} />
      )}
    </div>
  );
}

/** Lists that are not a topic or a paper. */
const lists: Record<string, string | undefined> = {
  all: "All questions",
  wrong: "Questions to try again",
  saved: "Saved questions",
};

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
    title="There is nothing to open here"
    action={
      <Button asChild>
        <Link href={questionsHref({})}>See your questions</Link>
      </Button>
    }
  >
    It is from another semester, or it was taken out of the question bank.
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
  const [question, courses] = await Promise.all([
    loadQuestion(access, id),
    practiceCourses(access),
  ]);
  if (!question) return <Gone />;
  if (question.retired)
    return (
      <>
        <EmptyNote
          level="h1"
          title="This question was taken out of the bank"
          action={
            <Button asChild>
              <Link href={questionsHref({})}>See your questions</Link>
            </Button>
          }
        >
          Nobody practises it any more, so you can’t answer or report it.
        </EmptyNote>
        <RetiredQuestion question={question} />
      </>
    );
  return (
    <>
      {/* Whoever looks after a course opens its questions from any semester. */}
      {courses.some(({ code }) => code === question.course.code) ? (
        <Back href={questionsHref({ course: question.course.code })}>
          {question.course.title}
        </Back>
      ) : (
        <Back href={questionsHref({})}>Question bank</Back>
      )}
      <h1 className="sr-only">Question</h1>
      <QuestionCard key={id} question={question} alone />
    </>
  );
}

/** One question after another, or all of them to read. */
async function Practice({
  access,
  params: { course = "", topic, paper, view, n, read, kind, since },
}: {
  access: ScheduleAccess;
  params: Params;
}) {
  const { title, topics, rows } = await courseQuestions(access, course);
  if (!rows.length) return <Gone />;
  const chosen = topics.find((t) => topicId(t.key) === topic);
  const every = pickRows(rows, topics, {
    topic,
    paper,
    view,
    since: Number(since ?? NaN),
  });
  const quick = every.filter(isQuick);
  const written = every.filter((row) => !isQuick(row));
  // A kind that isn't there shows all of them.
  const only =
    kind === "quick" && quick.length
      ? kind
      : kind === "written" && written.length
        ? kind
        : undefined;
  const list = only === "quick" ? quick : only ? written : every;
  if (!list.length)
    return topic || paper || view === "all" ? (
      <Gone />
    ) : (
      <EmptyNote
        level="h1"
        title={
          view === "saved" ? "Nothing saved here" : "Nothing left to try again"
        }
        action={
          <Button asChild>
            <Link href={questionsHref({ course })}>{title}</Link>
          </Button>
        }
      >
        {view === "saved"
          ? "Save a question from its page, and it waits for you here."
          : "Questions you get wrong wait for you here."}
      </EmptyNote>
    );
  const here = (more: Record<string, string | number | undefined>) =>
    questionsHref({ course, topic, paper, view, since, kind: only, ...more });
  const step = (to: number) => here({ n: to + 1 });
  const whole = (value: string | undefined, most: number) =>
    Math.min(most, Math.max(1, Math.trunc(Number(value)) || 1)) - 1;
  const pages = Math.ceil(list.length / MOST_READ);
  const page = whole(read, pages);
  const at = whole(n, list.length);
  const from = page * MOST_READ;
  const shown = await loadQuestions(
    access,
    (read ? list.slice(from, from + MOST_READ) : [list[at]]).map(
      ({ id }) => id,
    ),
  );
  if (!shown.length) return <Gone />;
  const source = paper && papersOf(rows).find((p) => paperId(p) === paper);
  const name = source
    ? `${examName(source.exam)} ${source.year}`
    : topic === "other"
      ? "Other questions"
      : topic?.includes(",")
        ? "For the championship"
        : (chosen?.text.replace(/\.$/, "") ?? lists[view ?? "all"]!);
  const sorts = [
    { label: "All", count: every.length, value: undefined },
    { label: "Quick", count: quick.length, value: "quick" },
    { label: "Written", count: written.length, value: "written" },
  ];
  return (
    <>
      <div className="grid gap-4">
        <Back href={questionsHref({ course, view: paper && "papers" })}>
          {title}
        </Back>
        <div className="flex items-end justify-between gap-6">
          <h1 className="text-section min-w-0 wrap-anywhere">{name}</h1>
          {!read && (
            <p className="text-muted-foreground shrink-0 text-base tabular-nums">
              {at + 1} of {list.length}
            </p>
          )}
        </div>
        {!read && <ProgressTrack plain done={at + 1} total={list.length} />}
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-3">
          <ViewLinks
            label="How to go through them"
            guide="read-all"
            links={[
              {
                label: "One at a time",
                href: here({ n: read ? from + 1 : at + 1 }),
                open: !read,
              },
              {
                label: "Read them all",
                href: here({
                  read: read ? page + 1 : Math.floor(at / MOST_READ) + 1,
                }),
                open: !!read,
              },
            ]}
          />
          {!!quick.length && !!written.length && (
            <ViewLinks
              label="Kind of question"
              links={sorts.map(({ label, count, value }) => ({
                label: label + " " + count,
                href: here({ kind: value, ...(read ? { read: 1 } : { n: 1 }) }),
                open: only === value,
              }))}
            />
          )}
        </div>
      </div>
      {read ? (
        <>
          <ReadList
            key={[name, only, page].join()}
            questions={shown}
            first={from + 1}
            total={list.length}
          />
          <Steps
            back={page > 0 && here({ read: page })}
            next={page + 1 < pages && here({ read: page + 2 })}
          />
        </>
      ) : (
        <>
          <QuestionCard
            key={shown[0].id}
            question={shown[0]}
            next={at + 1 < list.length ? step(at + 1) : undefined}
          />
          <Steps
            back={at > 0 && step(at - 1)}
            next={at + 1 < list.length && step(at + 1)}
          />
        </>
      )}
    </>
  );
}

function Steps({ back, next }: { back: string | false; next: string | false }) {
  if (!back && !next) return null;
  return (
    <nav
      aria-label="Questions"
      className="border-line flex justify-between gap-4 border-t pt-4"
    >
      {back ? (
        <Button asChild variant="ghost">
          <Link href={back}>
            <ArrowLeft aria-hidden /> Previous
          </Link>
        </Button>
      ) : (
        <span />
      )}
      {next && (
        <Button asChild variant="ghost">
          <Link href={next}>
            Next <ArrowRight aria-hidden />
          </Link>
        </Button>
      )}
    </nav>
  );
}

function SearchBox({ course, text }: { course?: string; text?: string }) {
  return (
    <Form
      action={QUESTIONS}
      role="search"
      className="relative w-full sm:w-72"
      data-guide="search-questions"
    >
      {course && <input type="hidden" name="course" value={course} />}
      <SearchIcon
        aria-hidden
        className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
      />
      <Input
        key={text}
        type="search"
        name="q"
        defaultValue={text}
        aria-label="Search all questions"
        placeholder="Search all questions"
        enterKeyHint="search"
        maxLength={80}
        className="pl-9"
      />
    </Form>
  );
}

async function Found({
  access,
  course = "",
  text,
}: {
  access: ScheduleAccess;
  course?: string;
  text: string;
}) {
  const { found, more } = await searchQuestions(access, text, course);
  return (
    <>
      <div className="grid gap-4">
        <Back href={questionsHref({ course })}>Question bank</Back>
        <h1 className="text-section">
          {found.length
            ? (more ? "The first " : "") + many(found.length)
            : "Nothing found"}
        </h1>
        <SearchBox course={course} text={text} />
      </div>
      {found.length ? (
        <ul className="border-line divide-line divide-y border-y">
          {found.map(({ id, body, course, topic }) => (
            <li
              key={id}
              className="hover:bg-muted relative grid grid-cols-1 gap-1 py-4 lg:px-2"
            >
              <Gist id={id} body={body} />
              <p className="text-muted-foreground text-sm wrap-anywhere">
                {[course, topic].filter(Boolean).join(" · ")}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground max-w-prose text-base">
          Try fewer words, or the name of a topic.
        </p>
      )}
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
  const [courses, reported] = await Promise.all([
    practiceCourses(access),
    countMistakes(access),
  ]);
  if (!courses.length)
    return (
      <EmptyNote level="h1" title="No questions yet">
        You practise the questions of your own semester. They appear here once
        your semester is set up and someone adds them.
      </EmptyNote>
    );
  const course = params.course
    ? courses.find((c) => c.code === params.course)
    : courses[0];
  if (!course)
    return (
      <EmptyNote
        level="h1"
        title="No questions for this course"
        action={
          <Button asChild>
            <Link href={questionsHref({})}>See your questions</Link>
          </Button>
        }
      >
        You practise the questions of your own semester. This course is not in
        it, or nobody has added questions yet.
      </EmptyNote>
    );
  const { code } = course;
  const view = ["papers", "reported", "tests"].includes(params.view ?? "")
    ? params.view
    : undefined;
  const [{ topics, rows }, mistakes, tests] = await Promise.all([
    courseQuestions(access, code),
    view === "reported" ? loadMistakes(access) : null,
    view === "tests" ? listMocks(access) : null,
  ]);
  const papers = papersOf(rows);
  const tried = rows.filter((row) => row.right !== null).length;
  const quick = rows.filter(isQuick).length;
  const wrongs = pickRows(rows, topics, { view: "wrong" });
  const saved = pickRows(rows, topics, { view: "saved" });
  const since = openedNow();
  const known = new Set(topics.map((topic) => topic.key));
  const parts = [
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
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <CoursePicker courses={courses} course={code} view={view} />
        <SearchBox course={code} />
      </div>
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
      <div className="no-scrollbar -mx-4.5 overflow-x-auto px-4.5 whitespace-nowrap *:w-max lg:mx-0 lg:px-0">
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
              label: reported ? `Reported ${reported}` : "Reported",
              href: { view: "reported" },
              open: view === "reported",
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
      {!view && !!(wrongs.length + saved.length) && (
        <ListSection title="Yours">
          {!!wrongs.length && (
            <ListRow
              href={questionsHref({ course: code, view: "wrong", since, n: 1 })}
              title="To try again"
              detail="Questions you got wrong"
              aside={many(wrongs.length)}
            />
          )}
          {!!saved.length && (
            <ListRow
              href={questionsHref({ course: code, view: "saved", since, n: 1 })}
              title="Saved"
              detail="Questions you kept to come back to"
              aside={many(saved.length)}
            />
          )}
        </ListSection>
      )}
      {!view &&
        [...new Set(parts.map((topic) => topic.chapter))].map((chapter) => (
          <ListSection key={chapter} title={chapter}>
            {parts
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
      {mistakes && <MistakeList course={course} {...mistakes} />}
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

const openedNow = () => Date.now();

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
            ) : !marks ? (
              <span className="text-muted-foreground">Marks at 10 PM</span>
            ) : marks.left === count ? (
              <span className="text-muted-foreground">Mark your answers</span>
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

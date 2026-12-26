import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import EmptyNote from "@/components/shared/empty-note";
import ListRow, { ListSection } from "@/components/shared/list-row";
import PageHeader from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import {
  listFridays,
  loadChampionship,
  loadResults,
  otherSeries,
  type Cover,
  type PastFriday,
} from "@/lib/championship/data";
import {
  ANSWERS_XP,
  PLACES_XP,
  TAKING_PART_XP,
} from "@/lib/championship/marks";
import {
  CHAMPIONSHIP,
  fridayHref,
  GRACE,
  MINUTES,
} from "@/lib/championship/rules";
import { settleDue } from "@/lib/championship/settle";
import { clock } from "@/lib/clock";
import { questionsHref } from "@/lib/questions/marking";
import { getScheduleAccess, type ScheduleAccess } from "@/lib/schedule/access";
import {
  addDays,
  formatDayPhrase,
  formatShortDate,
  todayInDhaka,
} from "@/lib/schedule/dates";
import { requireStudent } from "@/lib/student-session";
import { ordinal } from "@/lib/leagues/rules";
import LateAnswers from "../questions/late-answers";
import Paper from "./paper";
import RefreshAt from "./refresh-at";
import Results from "./results";
import Start from "./start";

export const metadata = { title: "Championship" };

const MOST_TOPICS = 6;

export default async function ChampionshipPage({
  searchParams,
}: {
  searchParams: Promise<{ day?: string; series?: string }>;
}) {
  await requireStudent();
  const [access, params] = await Promise.all([
    getScheduleAccess(),
    searchParams,
  ]);
  if (!access) return null;
  const series = params.series ?? access.ownSeries;
  if (series === access.ownSeries || otherSeries(access).includes(series))
    await settleDue(series);
  return (
    <div className="mx-auto flex max-w-[70rem] flex-col gap-8">
      {params.day ? (
        <OneFriday access={access} day={params.day} series={series} />
      ) : (
        <ThisWeek access={access} />
      )}
    </div>
  );
}

async function OneFriday({
  access,
  day,
  series,
}: {
  access: ScheduleAccess;
  day: string;
  series: string;
}) {
  const results = await loadResults(access, day, series);
  if (!results)
    return (
      <EmptyNote
        level="h1"
        title="There is nothing to open here"
        action={
          <Button asChild>
            <Link href={CHAMPIONSHIP}>See the championship</Link>
          </Button>
        }
      >
        No championship took place then, or it was in another series.
      </EmptyNote>
    );
  return (
    <>
      <Link
        href={CHAMPIONSHIP}
        className="text-action flex min-h-11 items-center gap-2 self-start text-base hover:underline"
      >
        <ArrowLeft aria-hidden className="size-5" /> Championship
      </Link>
      <Results results={results} roll={access.studentId.slice(8)} />
    </>
  );
}

async function ThisWeek({ access }: { access: ScheduleAccess }) {
  const now = clock();
  const today = todayInDhaka(now);
  const roll = access.studentId.slice(8);
  const [next, fridays] = await Promise.all([
    loadChampionship(access, now),
    listFridays(access, access.ownSeries),
  ]);
  if (next.state === "running")
    return (
      <Paper
        key={next.friday}
        day={next.friday}
        roll={roll}
        now={next.now}
        endsAt={next.endsAt}
        closesAt={next.closesAt}
        questions={next.questions}
      />
    );
  if (next.state === "done")
    return (
      <>
        <PageHeader
          eyebrow={next.submitted ? "Your answers are in" : "Your time is up"}
          title="Results at 10 PM"
          detail={`You answered ${next.answered} of ${next.count} questions. You see your mark, your place and every solution when the championship closes.`}
        />
        <LateAnswers id={`championship ${next.friday} ${roll}`} />
        <RefreshAt at={next.closesAt + GRACE + 1000} serverNow={next.now} />
      </>
    );
  // From 10 PM until midnight, tonight's results are what matters.
  if (fridays[0]?.day === today) {
    const results = await loadResults(access, today);
    if (results)
      return (
        <>
          <Results results={results} roll={roll} />
          <Fridays rows={fridays.slice(1)} />
        </>
      );
  }
  const others = await Promise.all(
    otherSeries(access).map(async (series) => ({
      series,
      rows: await listFridays(access, series),
    })),
  );
  const past = (
    <>
      <Fridays rows={fridays} today={today} />
      {others.map(({ series, rows }) => (
        <Fridays key={series} rows={rows} series={series} />
      ))}
    </>
  );
  const practise = (
    <Button asChild>
      <Link href={questionsHref({})}>Practise questions</Link>
    </Button>
  );
  if (next.state === "no semester")
    return (
      <>
        <EmptyNote level="h1" title="No championship yet">
          It begins on the first Friday of your semester. Your series has no
          running semester right now.
        </EmptyNote>
        {past}
      </>
    );
  if (next.state === "skipped" || next.state === "too few")
    return (
      <>
        <PageHeader
          eyebrow={formatShortDate(next.friday)}
          title="There is no championship this Friday"
          detail={
            next.state === "too few"
              ? "The question bank has too few questions on what comes next. There is one again as soon as it has at least ten."
              : next.reason +
                (next.next
                  ? ` The next one is ${formatDayPhrase(today, next.next)}.`
                  : "")
          }
          actions={practise}
        />
        {past}
      </>
    );
  const { covers, count } = next;
  const fresh = covers.find(({ count, tried }) => tried < count) ?? covers[0];
  return (
    <>
      {next.state === "open" ? (
        <Start count={count} closesAt={next.closesAt} serverNow={next.now} />
      ) : (
        <PageHeader
          eyebrow={formatShortDate(next.friday) + ", 8 PM to 10 PM"}
          title={`The championship is ${formatDayPhrase(today, next.friday)} at 8 PM`}
          detail={`${count} questions from past papers, about the topics below. Everyone in your series gets the same ones.`}
          actions={
            <Button asChild>
              <Link href={fresh.href}>Practise for Friday</Link>
            </Button>
          }
        />
      )}
      <Covers covers={covers} open={next.state === "open"} />
      <Rules />
      {past}
      <RefreshAt
        at={
          (next.state === "open" ? next.closesAt + GRACE : next.opensAt) + 1000
        }
        serverNow={next.now}
      />
    </>
  );
}

/**
 * What comes up, with the way to practise it. Not while it is open: the closed
 * solutions in those lists would show which questions are in the paper.
 */
function Covers({ covers, open }: { covers: Cover[]; open: boolean }) {
  return (
    <div
      className="grid gap-3"
      data-guide={open ? undefined : "championship-covers"}
    >
      <ListSection title="What it covers">
        {covers.map(({ course, title, topics, count, tried, href }) => (
          <ListRow
            key={course}
            href={open ? undefined : href}
            title={title}
            detail={topics.length ? topics.join(", ") : "The whole course"}
            // The topics of a test, but not all that was taught so far.
            whole={topics.length <= MOST_TOPICS}
            aside={
              <>
                <span className="block font-semibold">
                  {count === 1 ? "1 question" : count + " questions"}
                </span>
                {!!tried && (
                  <span className="text-muted-foreground">{tried} tried</span>
                )}
              </>
            }
          />
        ))}
      </ListSection>
      {!open && (
        <p className="text-muted-foreground max-w-prose text-sm">
          Open a course to practise exactly what can come up.
          {covers.some(({ topics }) => topics.length) &&
            " If its topics have too few questions, others of the same course fill the paper."}
        </p>
      )}
    </div>
  );
}

function Rules() {
  return (
    <section
      aria-labelledby="championship-rules"
      className="grid gap-3"
      data-guide="championship-rules"
    >
      <h2 id="championship-rules" className="text-section">
        How it works
      </h2>
      <ul className="grid max-w-prose list-disc gap-2 pl-5 text-base">
        <li>
          You have one attempt of {MINUTES} minutes, at any time between 8 PM
          and 10 PM.
        </li>
        <li>
          Answering half of it earns {TAKING_PART_XP} XP, right answers up to{" "}
          {ANSWERS_XP}, and the first three places {PLACES_XP[0]},{" "}
          {PLACES_XP[1]} and {PLACES_XP[2]}.
        </li>
        <li>
          Results come at 10 PM. Until then, nobody can open the solutions of
          its courses.
        </li>
      </ul>
    </section>
  );
}

/** The ones that are over, each with the student's own result. */
function Fridays({
  rows,
  series,
  today,
}: {
  rows: PastFriday[];
  /** Another series they look after. */
  series?: string;
  today?: string;
}) {
  if (!rows.length) return null;
  return (
    <div data-guide={series ? undefined : "championship-results"}>
      <ListSection
        title={series ? `Results of ${series} Series` : "Earlier Fridays"}
      >
        {rows.map(({ day, courses, count, marks, place }) => (
          <ListRow
            key={day}
            href={fridayHref(day, series)}
            title={
              today && day >= addDays(today, -7)
                ? `Last Friday, ${formatShortDate(day)}`
                : formatShortDate(day)
            }
            detail={courses.join(", ")}
            aside={
              marks === null ? (
                !series && (
                  <span className="text-muted-foreground">Not taken</span>
                )
              ) : (
                <>
                  <span className="block font-semibold">
                    {marks} of {count}
                  </span>
                  {place && (
                    <span className="text-muted-foreground">
                      {ordinal(place)} place
                    </span>
                  )}
                </>
              )
            }
          />
        ))}
      </ListSection>
    </div>
  );
}

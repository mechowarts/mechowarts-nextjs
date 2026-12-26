import PersonAvatar from "@/components/schedule/teacher-avatar";
import PageHeader from "@/components/shared/page-header";
import type { Results as Loaded } from "@/lib/championship/data";
import { FEWEST_PLAYERS } from "@/lib/championship/marks";
import { formatShortDate } from "@/lib/schedule/dates";
import { cn } from "@/lib/utils";
import { ordinal } from "@/lib/leagues/rules";
import LateAnswers from "../questions/late-answers";
import { ReportMistake } from "../questions/report";
import SaveButton from "../questions/save-button";
import { SolvedQuestion } from "../questions/test-result";
import { GiveTheMark, MarkAgain } from "./corrections";

const number = (value: number) => value.toLocaleString("en-US");

/** Mark, place and XP in one sentence. */
export function sentence(
  { marks, place, xp }: NonNullable<Loaded["own"]>,
  count: number,
) {
  const mark = `You got ${marks} of ${count}`;
  if (place)
    return `${mark}, came ${ordinal(place)} and earned ${number(xp)} XP`;
  return xp ? `${mark} and earned ${number(xp)} XP` : mark;
}

/** A championship that is over: how it went, who came first, and why. */
export default function Results({
  results: { id, day, players, own, first, correct, questions },
  roll,
}: {
  results: Loaded;
  roll: string;
}) {
  const count = questions.length;
  const played = questions.some(({ answer }) => answer);
  const took =
    players === 1 ? "1 student took part." : `${players} students took part.`;
  return (
    <>
      <PageHeader
        eyebrow={"Friday " + formatShortDate(day)}
        title={own ? sentence(own, count) : "The questions of this Friday"}
        detail={
          players < FEWEST_PLAYERS
            ? `${took} There are places when at least five do.`
            : took
        }
      />
      {own && <LateAnswers id={`championship ${day} ${roll}`} />}
      {!!correct?.changed && (
        <MarkAgain championship={id} changed={correct.changed} />
      )}
      {!!first.length && (
        <section
          aria-labelledby="first-places"
          className="grid max-w-3xl gap-3"
        >
          <h2 id="first-places" className="text-section">
            First ten places
          </h2>
          <ol className="border-line divide-line divide-y border-y tabular-nums">
            {first.map((row) => {
              const me = row.roll === roll;
              return (
                <li
                  key={row.roll}
                  className={cn(
                    "grid min-h-16 grid-cols-[2rem_2.5rem_minmax(0,1fr)_auto] items-center gap-3 px-2 py-2 text-base",
                    me && "bg-selected font-semibold",
                  )}
                >
                  <span className="text-muted-foreground font-normal">
                    {row.place}
                  </span>
                  <PersonAvatar
                    size="md"
                    name={row.name}
                    photo={row.image ?? undefined}
                  />
                  <span className="min-w-0 wrap-anywhere">
                    {me ? "You" : row.name}
                  </span>
                  <span>
                    {row.marks} of {count}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
      )}
      <section aria-labelledby="paper" className="grid grid-cols-1 gap-3">
        <h2 id="paper" className="text-section">
          The questions
        </h2>
        <ol className="divide-line border-line grid grid-cols-1 divide-y border-y">
          {questions.map((question, i) => (
            <SolvedQuestion
              key={question.id}
              number={i + 1}
              question={question}
              mark={own && <Mark question={question} played={played} />}
            >
              {question.open && (
                <>
                  <ReportMistake question={question} />
                  <SaveButton question={question} />
                </>
              )}
              {correct && !question.everyoneRight && (
                <GiveTheMark championship={id} question={question.id} />
              )}
            </SolvedQuestion>
          ))}
        </ol>
      </section>
    </>
  );
}

function Mark({
  question: { everyoneRight, correct, answer, held },
  played,
}: {
  question: Loaded["questions"][number];
  /** They answered something, so a mark for everyone is theirs too. */
  played: boolean;
}) {
  if (held) return null;
  const given = everyoneRight && played;
  const right = given || correct;
  return (
    <p
      className={cn(
        "shrink-0 text-base font-semibold",
        right
          ? "text-action"
          : answer
            ? "text-destructive"
            : "text-muted-foreground",
      )}
    >
      {given
        ? "Everyone got this mark"
        : correct
          ? "Right"
          : answer
            ? "Wrong"
            : "Empty"}
    </p>
  );
}

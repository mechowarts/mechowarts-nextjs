"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import QuestionText from "@/components/questions/question-text";
import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { HELD } from "@/lib/championship/rules";
import { rateQuestion, tryQuestion } from "@/lib/questions/community";
import { letter } from "@/lib/questions/letter";
import type { PracticeQuestion, Solution } from "@/lib/questions/practice";
import { cn } from "@/lib/utils";
import { FixNotice, ReportAnswer, ReportMistake } from "./report";
import SaveButton from "./save-button";

/** What it is about, what it is worth and where it was asked. */
export function About({ question }: { question: PracticeQuestion }) {
  const { topic, marks, asked } = question;
  return (
    <p className="text-muted-foreground text-sm wrap-anywhere">
      {[
        topic,
        marks && (marks === 1 ? "1 mark" : marks + " marks"),
        asked.length && "Asked in " + asked.join("; "),
      ]
        .filter(Boolean)
        .join(" · ")}
    </p>
  );
}

/** The four options, before and after the answer is known. */
export function Options({
  question: { id, choices },
  picked,
  right,
  onPick,
}: {
  question: Pick<PracticeQuestion, "id" | "choices">;
  picked: number | null;
  /** The right one, once it may be shown. */
  right?: number | null;
  onPick?: (index: number) => void;
}) {
  const known = right !== undefined && right !== null;
  return (
    <fieldset
      disabled={!onPick}
      className="border-line divide-line divide-y border-y text-base"
    >
      <legend className="sr-only">Options</legend>
      {choices?.map((choice, i) => (
        <label
          key={i}
          className={cn(
            "grid min-h-12 grid-cols-[1.25rem_1.25rem_minmax(0,1fr)_1.25rem] items-center gap-3 px-2 py-3",
            onPick && "hover:bg-muted cursor-pointer",
            (known ? right === i : picked === i) && "bg-selected",
          )}
        >
          <input
            type="radio"
            name={"option-" + id}
            checked={picked === i}
            onChange={() => onPick?.(i)}
            className="accent-action size-4"
          />
          <span className="text-muted-foreground">{letter(i)}</span>
          <span className="wrap-anywhere">
            <QuestionText pieces={choice} />
            {known && right === i && (
              <span className="sr-only">, the right one</span>
            )}
          </span>
          {known && right === i ? (
            <Check aria-hidden className="text-action size-5" />
          ) : (
            known &&
            picked === i && (
              <X aria-hidden className="text-destructive size-5" />
            )
          )}
        </label>
      ))}
    </fieldset>
  );
}

/** The answer in one line, for a question that asks for a number. */
export function NumberAnswer({
  solution: { answerValue, unit, tolerancePercent },
}: {
  solution: Solution;
}) {
  return (
    <p className="text-section">
      {[answerValue, unit].filter((part) => part !== null).join(" ")}
      {!!tolerancePercent && (
        <span className="text-muted-foreground block text-sm font-normal">
          Anything within {tolerancePercent}% counts as right.
        </span>
      )}
    </p>
  );
}

/** A question that was taken out of the bank, for whoever opens a link to it. */
export function RetiredQuestion({ question }: { question: PracticeQuestion }) {
  return (
    <article className="grid grid-cols-1 gap-6">
      <About question={question} />
      <div className="max-w-[48rem] text-lg wrap-anywhere">
        <QuestionText pieces={question.body} />
      </div>
      {question.kind === "choice" && (
        <div className="max-w-[48rem]">
          <Options question={question} picked={null} />
        </div>
      )}
      <ReportAnswer question={question} />
    </article>
  );
}

/** One question to work on: answer it, see the solution, report a mistake. */
export default function QuestionCard({
  question,
  next,
  alone = false,
}: {
  question: PracticeQuestion;
  /** Opened by itself, by someone who may fix it. */
  alone?: boolean;
  /** The address of the question after this one. */
  next?: string;
}) {
  const action = useScheduleAction();
  const [picked, setPicked] = useState<number | null>(null);
  const [typed, setTyped] = useState("");
  const [checked, setChecked] = useState<
    Solution & { right: boolean | null; version: number }
  >();
  const [rated, setRated] = useState<boolean>();
  const field = useId();
  const { id, kind, unit, held, version } = question;
  // A solution from before somebody's fix is not the solution any more.
  const result = checked?.version === version ? checked : undefined;

  const check = () =>
    void action.run(
      () =>
        tryQuestion({
          id,
          answer:
            kind === "choice"
              ? picked === null
                ? null
                : String(picked)
              : kind === "number"
                ? typed
                : null,
        }),
      (data) => data && setChecked({ ...data, version }),
    );
  const rate = (right: boolean) =>
    void action.run(
      () => rateQuestion({ id, right }),
      () => setRated(right),
    );
  const finished = result && (kind !== "written" || rated !== undefined);

  return (
    <article className="grid grid-cols-1 gap-6">
      <About question={question} />
      <div className="max-w-[48rem] text-lg wrap-anywhere">
        <QuestionText pieces={question.body} />
      </div>
      <form
        className="grid max-w-[48rem] grid-cols-1 gap-6"
        onSubmit={(event) => {
          event.preventDefault();
          if (!result) check();
        }}
      >
        {kind === "choice" && (
          <Options
            question={question}
            picked={picked}
            right={result?.answerIndex}
            onPick={result || held ? undefined : setPicked}
          />
        )}
        {kind === "number" && !held && (
          <div className="grid max-w-xs gap-2">
            <Label htmlFor={field}>
              Your answer{unit ? ", in " + unit : ""}
            </Label>
            <Input
              id={field}
              value={typed}
              readOnly={!!result}
              inputMode="text"
              autoComplete="off"
              maxLength={60}
              onChange={(event) => setTyped(event.target.value)}
            />
          </div>
        )}
        {held && !result && (
          <p className="text-muted-foreground text-base">{HELD}</p>
        )}
        {!result && !held && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Button
              disabled={
                action.pending ||
                (kind === "choice" && picked === null) ||
                (kind === "number" && !typed.trim())
              }
            >
              {action.pending
                ? "One moment…"
                : kind === "written"
                  ? "Show the solution"
                  : "Check my answer"}
            </Button>
            {kind === "written" && (
              <p className="text-muted-foreground text-sm">
                Work it out on paper first.
              </p>
            )}
          </div>
        )}
      </form>
      {result && (
        <section
          aria-live="polite"
          className="border-line grid max-w-[48rem] grid-cols-1 gap-4 border-t pt-6"
        >
          <h2
            className={cn(
              "text-section",
              result.right === false && "text-destructive",
              result.right && "text-action",
            )}
          >
            {result.right === null
              ? "Solution"
              : result.right
                ? "That is right"
                : "Not quite"}
          </h2>
          {kind === "number" && <NumberAnswer solution={result} />}
          <div className="text-base wrap-anywhere">
            <QuestionText pieces={result.solution} />
          </div>
          {kind === "written" && rated === undefined && (
            <div className="flex flex-wrap items-center gap-2">
              <p className="mr-2 text-base font-semibold">Did you get it?</p>
              <Button
                variant="outline"
                disabled={action.pending}
                onClick={() => rate(true)}
              >
                <Check aria-hidden /> Yes
              </Button>
              <Button
                variant="outline"
                disabled={action.pending}
                onClick={() => rate(false)}
              >
                Not yet
              </Button>
            </div>
          )}
          {finished && next && (
            <Button asChild className="justify-self-start">
              <Link href={next}>
                Next question <ArrowRight aria-hidden />
              </Link>
            </Button>
          )}
        </section>
      )}
      <ActionError error={action.error} />
      {/* What others wrote may give the answer away. */}
      {alone || checked ? (
        <>
          <ReportAnswer question={question} />
          <FixNotice question={question} />
        </>
      ) : (
        question.reports.some((report) => !report.mine) && (
          <p className="text-muted-foreground text-sm">
            A student reported a mistake here. You see it with the solution.
          </p>
        )
      )}
      <div className="flex flex-wrap items-center gap-x-1 gap-y-2">
        <ReportMistake question={question} />
        <SaveButton question={question} />
      </div>
    </article>
  );
}

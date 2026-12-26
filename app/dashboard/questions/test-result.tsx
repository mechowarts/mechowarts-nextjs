"use client";

import type { ReactNode } from "react";
import QuestionText from "@/components/questions/question-text";
import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import Choice from "@/components/shared/choice";
import PageHeader from "@/components/shared/page-header";
import { HELD } from "@/lib/championship/rules";
import { readNumber } from "@/lib/questions/marking";
import { markOwnAnswer } from "@/lib/questions/mock";
import type {
  Mock,
  PracticeQuestion,
  Solution,
} from "@/lib/questions/practice";
import { cn } from "@/lib/utils";
import LateAnswers from "./late-answers";
import { About, NumberAnswer, Options } from "./question-card";
import { FixNotice, ReportAnswer, ReportMistake } from "./report";
import SaveButton from "./save-button";

/** A finished test: the marks, and the solution of every question. */
export default function TestResult({ test }: { test: Mock }) {
  const { marks } = test;
  return (
    <>
      <PageHeader
        eyebrow={test.title}
        title={
          !marks
            ? "Your marks come at 10 PM"
            : marks.left === test.questions.length
              ? "Mark your answers"
              : `${marks.got} out of ${marks.outOf}`
        }
        detail={
          !marks
            ? "Tonight’s championship covers this course. When it is over, you see your marks and the solutions here."
            : marks.left
              ? `Read each solution and give your answer its marks. ${marks.left} left.`
              : "Read the solutions of the ones that went wrong. A new test brings them back."
        }
      />
      <LateAnswers id={`test ${test.id} ${test.roll}`} />
      <ol className="divide-line border-line grid grid-cols-1 divide-y border-y">
        {test.questions.map((question, i) => (
          <SolvedQuestion
            key={question.id}
            number={i + 1}
            question={question}
            mark={<Marks test={test.id} question={question} />}
          >
            <ReportMistake question={question} />
            <SaveButton question={question} />
          </SolvedQuestion>
        ))}
      </ol>
    </>
  );
}

/** A question of a test that is over: their answer, the right one, and why. */
export function SolvedQuestion({
  number,
  question,
  mark,
  children,
}: {
  number: number;
  question: PracticeQuestion & {
    /** Nothing at all for someone who did not take the test. */
    answer?: string | null;
    correct: boolean | null;
    solution: Solution | null;
  };
  mark: ReactNode;
  /** The buttons below it. */
  children: ReactNode;
}) {
  const { kind, unit, answer, correct, solution } = question;
  return (
    <li className="grid max-w-[48rem] grid-cols-1 gap-4 py-8">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-section">Question {number}</h2>
        {mark}
      </div>
      <About question={question} />
      <div className="text-lg wrap-anywhere">
        <QuestionText pieces={question.body} />
      </div>
      {kind === "choice" && (
        <Options
          question={question}
          picked={answer ? Number(answer) : null}
          right={solution?.answerIndex}
        />
      )}
      {kind === "number" && answer !== undefined && (
        <p className="text-base">
          {answer === null
            ? "You left it empty."
            : readNumber(answer, unit) === null
              ? `You wrote “${answer}”, which can’t be read as a number.`
              : "You wrote " + answer + "."}
        </p>
      )}
      {question.held && (
        <p className="text-muted-foreground text-base">{HELD}</p>
      )}
      {solution && (
        <details
          // The ones to learn from are open already.
          open={correct === false || undefined}
          className="group"
        >
          <summary className="text-action min-h-11 cursor-pointer py-2 text-base">
            Solution
          </summary>
          <div className="grid grid-cols-1 gap-4 pt-2 text-base wrap-anywhere">
            {kind === "number" && <NumberAnswer solution={solution} />}
            <div>
              <QuestionText pieces={solution.solution} />
            </div>
          </div>
        </details>
      )}
      <ReportAnswer question={question} />
      <FixNotice question={question} />
      <div className="flex flex-wrap items-center gap-x-1 gap-y-2">
        {children}
      </div>
    </li>
  );
}

function Marks({
  test,
  question: { id, kind, got, outOf, held },
}: {
  test: string;
  question: Mock["questions"][number];
}) {
  const action = useScheduleAction();
  // The title says when they come.
  if (held) return null;
  if (kind !== "written")
    return (
      <p
        className={cn(
          "shrink-0 text-base font-semibold tabular-nums",
          got ? "text-action" : "text-destructive",
        )}
      >
        {got ?? 0} out of {outOf}
      </p>
    );
  const halves = Array.from({ length: outOf * 2 + 1 }, (_, i) =>
    String(outOf - i / 2),
  );
  return (
    <div className="grid shrink-0 justify-items-end gap-1">
      <Choice
        label="Your marks"
        value={got === null ? "" : String(got)}
        placeholder="Give marks"
        disabled={action.pending}
        options={halves.map(
          (mark) => [mark, `${mark} out of ${outOf}`] as const,
        )}
        onChange={(mark) =>
          void action.run(() =>
            markOwnAnswer({ id: test, question: id, got: Number(mark) }),
          )
        }
      />
      <ActionError error={action.error} />
    </div>
  );
}

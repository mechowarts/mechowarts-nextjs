"use client";

import QuestionText from "@/components/questions/question-text";
import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import Choice from "@/components/shared/choice";
import PageHeader from "@/components/shared/page-header";
import { markOwnAnswer } from "@/lib/questions/mock";
import type { Mock } from "@/lib/questions/practice";
import { cn } from "@/lib/utils";
import { About, NumberAnswer, Options } from "./question-card";
import { FixNotice, ReportMistake } from "./report";
import SaveButton from "./save-button";

/** A finished test: the marks, and the solution of every question. */
export default function TestResult({ test }: { test: Mock }) {
  const { marks } = test;
  return (
    <>
      <PageHeader
        eyebrow={test.title}
        title={`${marks.got} out of ${marks.outOf}`}
        detail={
          marks.left
            ? `Read the solutions and mark your own answers. ${marks.left} left.`
            : "Read the solutions of the ones that went wrong. A new test brings them back."
        }
      />
      <ol className="divide-line border-line grid grid-cols-1 divide-y border-y">
        {test.questions.map((question, i) => (
          <li
            key={question.id}
            className="grid max-w-[48rem] grid-cols-1 gap-4 py-8"
          >
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-section">Question {i + 1}</h2>
              <Marks test={test.id} question={question} />
            </div>
            <About question={question} />
            <div className="text-lg wrap-anywhere">
              <QuestionText pieces={question.body} />
            </div>
            {question.kind === "choice" && (
              <Options
                question={question}
                picked={
                  question.answer === null ? null : Number(question.answer)
                }
                right={question.solution?.answerIndex}
              />
            )}
            {question.kind === "number" && (
              <p className="text-base">
                {question.answer === null
                  ? "You left it empty."
                  : "You wrote " + question.answer + "."}
              </p>
            )}
            {question.solution && (
              <details
                // The ones to learn from are open already.
                open={question.correct === false || undefined}
                className="group"
              >
                <summary className="text-action min-h-11 cursor-pointer py-2 text-base">
                  Solution
                </summary>
                <div className="grid grid-cols-1 gap-4 pt-2 text-base wrap-anywhere">
                  {question.kind === "number" && (
                    <NumberAnswer solution={question.solution} />
                  )}
                  <div>
                    <QuestionText pieces={question.solution.solution} />
                  </div>
                </div>
              </details>
            )}
            <FixNotice question={question} />
            <div className="flex flex-wrap items-center gap-x-1 gap-y-2">
              <ReportMistake question={question} />
              <SaveButton question={question} />
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

function Marks({
  test,
  question: { id, kind, got, outOf },
}: {
  test: string;
  question: Mock["questions"][number];
}) {
  const action = useScheduleAction();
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

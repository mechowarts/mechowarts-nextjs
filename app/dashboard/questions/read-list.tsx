"use client";

import Link from "next/link";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import QuestionText from "@/components/questions/question-text";
import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import { Button } from "@/components/ui/button";
import { HELD } from "@/lib/championship/rules";
import { openSolutions } from "@/lib/questions/community";
import { questionHref } from "@/lib/questions/marking";
import type { PracticeQuestion, Solution } from "@/lib/questions/practice";
import { About, NumberAnswer, Options } from "./question-card";
import { ReportAnswer, ReportMistake } from "./report";
import SaveButton from "./save-button";

/** Many questions under each other, with their solutions closed at first. */
export default function ReadList({
  questions,
  first,
  total,
}: {
  questions: PracticeQuestion[];
  /** The number of the first one in the whole list. */
  first: number;
  total: number;
}) {
  const action = useScheduleAction();
  const [solutions, setSolutions] = useState(new Map<string, Solution>());
  const [open, setOpen] = useState(new Set<string>());
  const all = questions.every(({ id }) => open.has(id));

  function show(ids: string[]) {
    const opened = new Set([...open, ...ids]);
    const missing = ids.filter((id) => !solutions.has(id));
    if (!missing.length) return setOpen(opened);
    void action.run(
      () => openSolutions(missing),
      (found) => {
        setSolutions(new Map([...solutions, ...(found ?? [])]));
        setOpen(opened);
      },
    );
  }
  const hide = (ids: string[]) =>
    setOpen(new Set([...open].filter((id) => !ids.includes(id))));

  return (
    <div>
      <div className="bg-background border-line sticky -top-6 z-10 -mx-4.5 flex items-center justify-between gap-4 border-b px-4.5 py-3 lg:mx-0 lg:px-0">
        <p className="text-muted-foreground text-base tabular-nums">
          {total === 1
            ? "1 question"
            : `${first} to ${first + questions.length - 1} of ${total}`}
        </p>
        <Button
          variant="outline"
          data-guide="show-solutions"
          disabled={action.pending}
          onClick={() => {
            const ids = questions.map(({ id }) => id);
            if (all) hide(ids);
            else show(ids);
          }}
        >
          {all ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
          {all ? "Hide all solutions" : "Show all solutions"}
        </Button>
      </div>
      <ActionError error={action.error} />
      <ol className="divide-line border-line grid grid-cols-1 divide-y border-b">
        {questions.map((question, i) => {
          const { id, kind, body, held } = question;
          const solution = open.has(id) ? solutions.get(id) : undefined;
          return (
            <li
              key={id}
              aria-label={"Question " + (first + i)}
              className="grid max-w-[48rem] grid-cols-1 gap-4 py-8"
            >
              <div className="flex gap-3">
                <span
                  aria-hidden
                  className="text-sm font-semibold tabular-nums"
                >
                  {first + i}
                </span>
                <About question={question} />
              </div>
              <div className="text-lg wrap-anywhere">
                <QuestionText pieces={body} />
              </div>
              {kind === "choice" && (
                <Options
                  question={question}
                  picked={null}
                  right={solution?.answerIndex}
                />
              )}
              {solution && (
                <section
                  aria-label={"Solution " + (first + i)}
                  className="border-line grid grid-cols-1 gap-4 border-t pt-4"
                >
                  {kind === "number" && <NumberAnswer solution={solution} />}
                  <div className="text-base wrap-anywhere">
                    <QuestionText pieces={solution.solution} />
                  </div>
                  <ReportAnswer question={question} />
                  {question.reports.some((report) => !report.mine) && (
                    <p className="text-base">
                      A student thinks something is wrong here.{" "}
                      <Link
                        href={questionHref(id)}
                        className="text-action underline"
                      >
                        Look into it
                      </Link>
                    </p>
                  )}
                </section>
              )}
              <div className="flex flex-wrap items-center gap-x-1 gap-y-2">
                {held ? (
                  <p className="text-muted-foreground w-full text-base">
                    {HELD}
                  </p>
                ) : (
                  <Button
                    variant="ghost"
                    className="-ml-3"
                    aria-expanded={!!solution}
                    disabled={action.pending}
                    onClick={() => (solution ? hide([id]) : show([id]))}
                  >
                    {solution ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
                    {solution ? "Hide solution" : "Show solution"}
                  </Button>
                )}
                <SaveButton question={question} />
                <ReportMistake question={question} />
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

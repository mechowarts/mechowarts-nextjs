"use client";

import {
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import QuestionText from "@/components/questions/question-text";
import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import ConfirmAction from "@/components/shared/confirm-action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { countdown, notANumber, readNumber } from "@/lib/questions/marking";
import { finishMock, saveMockAnswer } from "@/lib/questions/mock";
import type { Mock } from "@/lib/questions/practice";
import { cn } from "@/lib/utils";
import { Options } from "./question-card";
import useTimeLeft from "./use-time-left";

/** Something was typed, but it is no number, so it would get no marks. */
export const isUnread = (typed: string, unit: string | null) =>
  !!typed.trim() && readNumber(typed, unit) === null;

/** Stays on top while the questions scroll: the name, the time and Finish. */
export function TestBar({
  title,
  left,
  note,
  children,
}: {
  title: string;
  left: number;
  /** Something quiet to know, such as a lost connection. */
  note?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="bg-background border-line sticky -top-6 z-10 -mx-4.5 border-b px-4.5 py-3 lg:mx-0 lg:px-0">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold">{title}</h1>
          <p
            role="timer"
            className={cn(
              "text-title tabular-nums",
              left < 60 && "text-destructive",
            )}
          >
            <span className="sr-only">Time left: </span>
            {countdown(left)}
          </p>
        </div>
        {children}
      </div>
      <p role="status" className="text-muted-foreground text-sm">
        {note}
      </p>
    </div>
  );
}

/** A test that is running: every question, and the time that is left. */
export default function TestPaper({ test }: { test: Mock }) {
  const action = useScheduleAction();
  const [answers, setAnswers] = useState(
    () => new Map(test.questions.map(({ id, answer }) => [id, answer ?? ""])),
  );
  const [unsaved, setUnsaved] = useState(0);
  const left = useTimeLeft(test.secondsLeft);
  const sent = useRef(false);
  const last = useRef<Promise<unknown>>(Promise.resolve());

  // Lets the last answer arrive before the paper is handed in.
  const finish = () =>
    action.run(async () => {
      await last.current;
      return finishMock(test.id);
    });
  const handIn = useEffectEvent(() => void finish());
  const over = left <= 0;
  useEffect(() => {
    if (!over || sent.current) return;
    sent.current = true;
    handIn();
  }, [over]);

  function save(question: string, answer: string) {
    setAnswers(new Map(answers).set(question, answer));
    // One after another, so an older answer can't arrive last.
    last.current = last.current
      .then(() => saveMockAnswer({ id: test.id, question, answer }))
      .then(
        (result) => setUnsaved((count) => (result.ok ? 0 : count + 1)),
        () => setUnsaved((count) => count + 1),
      );
  }

  const marked = test.questions.filter((q) => q.kind !== "written");
  const answered = marked.filter((q) => answers.get(q.id)).length;
  const missing = marked.length - answered;
  const unread = marked.filter(
    (q) => q.kind === "number" && isUnread(answers.get(q.id) ?? "", q.unit),
  ).length;
  return (
    <>
      <TestBar title={test.title} left={left}>
        <ConfirmAction
          tone="default"
          title="Finish the test?"
          description={
            ([
              missing &&
                `${missing} of ${marked.length} questions have no answer yet.`,
              unread &&
                (unread === 1
                  ? "1 answer can’t be read as a number."
                  : `${unread} answers can’t be read as a number.`),
            ]
              .filter(Boolean)
              .join(" ") || "You see your marks and the solutions next.") +
            " You can’t go back after this."
          }
          confirm="Finish"
          onConfirm={() => void finish()}
        >
          <Button disabled={action.pending}>
            {action.pending ? "Marking…" : "Finish"}
          </Button>
        </ConfirmAction>
      </TestBar>
      <ActionError error={action.error} />
      {!!unsaved && (
        <p role="alert" className="text-destructive text-base">
          Your last answer was not saved. Check your connection, then choose it
          again.
        </p>
      )}
      <ol className="divide-line border-line grid grid-cols-1 divide-y border-b">
        {test.questions.map((question, i) => (
          <li
            key={question.id}
            className="grid max-w-[48rem] grid-cols-1 gap-4 py-8"
          >
            <p className="text-muted-foreground text-sm">
              Question {i + 1} ·{" "}
              {question.outOf === 1 ? "1 mark" : question.outOf + " marks"}
            </p>
            <div className="text-lg wrap-anywhere">
              <QuestionText pieces={question.body} />
            </div>
            {question.kind === "choice" && (
              <Options
                question={question}
                picked={
                  answers.get(question.id)
                    ? Number(answers.get(question.id))
                    : null
                }
                onPick={(index) => save(question.id, String(index))}
              />
            )}
            {question.kind === "number" && (
              <NumberField
                unit={question.unit}
                value={answers.get(question.id) ?? ""}
                onSave={(answer) => save(question.id, answer)}
              />
            )}
          </li>
        ))}
      </ol>
    </>
  );
}

export function NumberField({
  unit,
  value,
  onSave,
}: {
  unit: string | null;
  value: string;
  onSave: (answer: string) => void;
}) {
  const [typed, setTyped] = useState(value);
  const field = useId();
  // Saves a moment after the last key, and when leaving the box.
  useEffect(() => {
    if (typed === value) return;
    const timer = setTimeout(() => onSave(typed), 800);
    return () => clearTimeout(timer);
  });
  // Not while they type: "-" and "2.5e" are on their way to a number.
  const unread = typed === value && isUnread(typed, unit);
  return (
    <div className="grid max-w-xs gap-2">
      <Label htmlFor={field}>Your answer{unit ? ", in " + unit : ""}</Label>
      <Input
        id={field}
        value={typed}
        aria-invalid={unread}
        aria-describedby={unread ? field + "unread" : undefined}
        autoComplete="off"
        maxLength={60}
        onChange={(event) => setTyped(event.target.value)}
        onBlur={() => typed !== value && onSave(typed)}
      />
      {unread && (
        <p
          id={field + "unread"}
          role="alert"
          className="text-destructive text-sm"
        >
          {notANumber(unit)}
        </p>
      )}
    </div>
  );
}

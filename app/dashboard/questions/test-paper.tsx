"use client";

import { useRouter } from "next/navigation";
import {
  useEffect,
  useEffectEvent,
  useId,
  useState,
  type ReactNode,
} from "react";
import QuestionText from "@/components/questions/question-text";
import ConfirmAction from "@/components/shared/confirm-action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { countdown, notANumber, readNumber } from "@/lib/questions/marking";
import { finishMock } from "@/lib/questions/mock";
import type { Mock } from "@/lib/questions/practice";
import { cn } from "@/lib/utils";
import { Options } from "./question-card";
import useAnswers from "./use-answers";
import useTimeLeft from "./use-time-left";

/** Something was typed, but it is no number, so it would get no marks. */
export const isUnread = (typed: string, unit: string | null) =>
  !!typed.trim() && readNumber(typed, unit) === null;

/** Stays on top while the questions scroll: the name, the time and Finish. */
export function TestBar({
  title,
  left,
  note,
  urgent,
  children,
}: {
  title: string;
  left: number;
  /** Something quiet to know, such as a lost connection. */
  note?: ReactNode;
  /** The note says that something did not work. */
  urgent?: boolean;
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
      <p
        role="status"
        className={cn(
          "text-sm",
          urgent ? "text-destructive" : "text-muted-foreground",
        )}
      >
        {note}
      </p>
    </div>
  );
}

/** A test that is running: every question, and the time that is left. */
export default function TestPaper({ test }: { test: Mock }) {
  const router = useRouter();
  const { id, now, endsAt } = test;
  const { answers, stuck, closed, handing, note, urgent, ...paper } =
    useAnswers({
      id: `test ${id} ${test.roll}`,
      saved: test.questions.map(({ n, answer }) => [n, answer ?? ""]),
      now,
      finish: (answers) => finishMock(id, answers),
    });
  const left = useTimeLeft(endsAt, now);
  const over = left <= 0;
  const handIn = useEffectEvent(() => void paper.handIn());
  useEffect(() => {
    if (over && !stuck) handIn();
  }, [over, stuck]);
  // The marks are on the page of the server.
  useEffect(() => {
    if (!closed) return;
    // Next is still busy with the action itself here.
    const timer = setTimeout(() => router.refresh());
    return () => clearTimeout(timer);
  }, [closed, router]);

  const given = ({ n }: Mock["questions"][number]) => answers.get(n) ?? "";
  const marked = test.questions.filter((q) => q.kind !== "written");
  const answered = marked.filter(given).length;
  const missing = marked.length - answered;
  const unread = marked.filter(
    (q) => q.kind === "number" && isUnread(given(q), q.unit),
  ).length;
  const next = test.questions.some((q) => q.held)
    ? "Tonight’s championship covers this course, so your marks and the solutions come at 10 PM."
    : marked.length < test.questions.length
      ? "You see the solutions next, and mark your written answers yourself."
      : "You see your marks and the solutions next.";
  return (
    <>
      <TestBar title={test.title} left={left} note={note} urgent={urgent}>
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
              .join(" ") || next) + " You can’t go back after this."
          }
          confirm="Finish"
          onConfirm={() => void paper.handIn()}
        >
          <Button disabled={handing || !!closed}>
            {handing || closed ? "Marking…" : "Finish"}
          </Button>
        </ConfirmAction>
      </TestBar>
      <ol className="divide-line border-line grid grid-cols-1 divide-y border-b">
        {test.questions.map((question) => (
          <li
            key={question.id}
            className="grid max-w-[48rem] grid-cols-1 gap-4 py-8"
          >
            <p className="text-muted-foreground text-sm">
              Question {question.n} ·{" "}
              {question.outOf === 1 ? "1 mark" : question.outOf + " marks"}
            </p>
            <div className="text-lg wrap-anywhere">
              <QuestionText pieces={question.body} />
            </div>
            {question.kind === "choice" && (
              <Options
                question={question}
                picked={given(question) ? Number(given(question)) : null}
                onPick={(index) => paper.answer(question.n, String(index))}
              />
            )}
            {question.kind === "number" && (
              <NumberField
                unit={question.unit}
                value={given(question)}
                onSave={(answer) => paper.answer(question.n, answer)}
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
  const [known, setKnown] = useState(value);
  const field = useId();
  // Only spaces are no answer.
  const answer = typed.trim();
  if (value !== known) {
    setKnown(value);
    // It came from another tab or device. What is being typed here stays.
    if (answer === known) setTyped(value);
  }
  // Saves a moment after the last key, and when leaving the box.
  useEffect(() => {
    if (answer === value) return;
    const timer = setTimeout(() => onSave(answer), 800);
    return () => clearTimeout(timer);
  });
  const leave = useEffectEvent(() => {
    if (answer !== value) onSave(answer);
  });
  useEffect(() => () => leave(), []);
  // Not while they type: "-" and "2.5e" are on their way to a number.
  const unread = answer === value && isUnread(answer, unit);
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
        onBlur={() => answer !== value && onSave(answer)}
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

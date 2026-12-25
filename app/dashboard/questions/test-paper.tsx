"use client";

import { useEffect, useEffectEvent, useId, useRef, useState } from "react";
import QuestionText from "@/components/questions/question-text";
import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import ConfirmAction from "@/components/shared/confirm-action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { finishMock, saveMockAnswer } from "@/lib/questions/mock";
import type { Mock } from "@/lib/questions/practice";
import { cn } from "@/lib/utils";
import { Options } from "./question-card";

const clock = (seconds: number) =>
  [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .filter((part, i) => i || part)
    .map((part, i) => (i ? String(part).padStart(2, "0") : part))
    .join(":");

/** A test that is running: every question, and the time that is left. */
export default function TestPaper({ test }: { test: Mock }) {
  const action = useScheduleAction();
  const [answers, setAnswers] = useState(
    () => new Map(test.questions.map(({ id, answer }) => [id, answer ?? ""])),
  );
  const [unsaved, setUnsaved] = useState(0);
  const [left, setLeft] = useState(test.secondsLeft);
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
    // The clock of the phone may change, but this one only goes forward.
    const end = performance.now() + test.secondsLeft * 1000;
    const timer = setInterval(
      () => setLeft(Math.max(0, Math.round((end - performance.now()) / 1000))),
      1000,
    );
    return () => clearInterval(timer);
  }, [test.secondsLeft]);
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
  return (
    <>
      <div className="bg-background border-line sticky -top-6 z-10 -mx-4.5 flex items-center justify-between gap-4 border-b px-4.5 py-3 lg:mx-0 lg:px-0">
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold">{test.title}</h1>
          <p
            role="timer"
            className={cn(
              "text-title tabular-nums",
              left < 60 && "text-destructive",
            )}
          >
            <span className="sr-only">Time left: </span>
            {clock(left)}
          </p>
        </div>
        <ConfirmAction
          tone="default"
          title="Finish the test?"
          description={
            missing
              ? `${missing} of ${marked.length} questions have no answer yet. You can’t go back after this.`
              : "You see your marks and the solutions next. You can’t go back after this."
          }
          confirm="Finish"
          onConfirm={() => void finish()}
        >
          <Button disabled={action.pending}>
            {action.pending ? "Marking…" : "Finish"}
          </Button>
        </ConfirmAction>
      </div>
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

function NumberField({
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
  return (
    <div className="grid max-w-xs gap-2">
      <Label htmlFor={field}>Your answer{unit ? ", in " + unit : ""}</Label>
      <Input
        id={field}
        value={typed}
        autoComplete="off"
        maxLength={60}
        onChange={(event) => setTyped(event.target.value)}
        onBlur={() => typed !== value && onSave(typed)}
      />
    </div>
  );
}

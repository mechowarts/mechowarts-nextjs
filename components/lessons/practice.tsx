"use client";

import { useId, useState } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import QuestionText from "@/components/questions/question-text";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ReadyTask } from "@/lib/lessons/lessons";
import { isRight, type Given } from "@/lib/lessons/tasks";
import { cn } from "@/lib/utils";
import Choices, { SLIDES } from "./choices";

const read = (text: string) =>
  text.trim() ? Number(text.trim().replace(",", ".")) : NaN;

/**
 * Questions one at a time. A wrong one comes back at the end, so finishing
 * means that everything was right once.
 */
export default function Practice({
  tasks,
  finished,
  onFinish,
}: {
  tasks: ReadyTask[];
  finished: boolean;
  onFinish: (answers: Given[]) => void;
}) {
  const [queue, setQueue] = useState(() => tasks.map((_, i) => i));
  const [answers, setAnswers] = useState<Record<number, Given>>({});
  const [round, setRound] = useState(0);
  const at = queue[0];
  const known = Object.keys(answers).length;

  if (at === undefined)
    return (
      <p className="text-section">
        {tasks.length === 2 ? "Both" : "All " + tasks.length} questions are
        right.
      </p>
    );
  return (
    <section aria-label="Practice questions" className="grid grid-cols-1 gap-4">
      <p className="text-muted-foreground text-sm tabular-nums">
        {known} of {tasks.length} right
      </p>
      <OneTask
        key={round}
        task={tasks[at]}
        last={queue.length === 1}
        locked={finished}
        onNext={(given) => {
          const right = isRight(tasks[at], given);
          const now = right ? { ...answers, [at]: given } : answers;
          const next = right ? queue.slice(1) : [...queue.slice(1), at];
          setAnswers(now);
          setQueue(next);
          setRound(round + 1);
          if (!next.length) onFinish(tasks.map((_, i) => now[i]));
        }}
      />
    </section>
  );
}

function OneTask({
  task,
  last,
  locked,
  onNext,
}: {
  task: ReadyTask;
  last: boolean;
  locked: boolean;
  onNext: (given: Given) => void;
}) {
  const id = useId();
  const [text, setText] = useState("");
  const [picked, setPicked] = useState<number>();
  /** The chosen order, or a bin for each item. */
  const [list, setList] = useState<number[]>(() =>
    task.kind === "sort" ? task.items.map(() => -1) : [],
  );
  const [checked, setChecked] = useState(false);

  const given: Given =
    task.kind === "number"
      ? read(text)
      : task.kind === "choice"
        ? (picked ?? -1)
        : list;
  const ready =
    task.kind === "number"
      ? Number.isFinite(given)
      : task.kind === "choice"
        ? picked !== undefined
        : list.length === task.items.length && !list.includes(-1);
  const right = isRight(task, given);

  return (
    <div className="grid grid-cols-1 gap-4">
      <p className={cn(SLIDES, "text-section")} id={id}>
        <QuestionText pieces={task.ask} />
      </p>

      {task.kind === "number" && (
        <form
          className="flex flex-wrap items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (ready) setChecked(true);
          }}
        >
          <Input
            aria-labelledby={id}
            inputMode="text"
            autoComplete="off"
            className="w-40 text-lg tabular-nums"
            value={text}
            disabled={checked}
            onChange={(event) => setText(event.target.value)}
          />
          {task.unit && (
            <span className="text-lg">
              <QuestionText pieces={task.unit} />
            </span>
          )}
        </form>
      )}

      {task.kind === "choice" && (
        <Choices
          choices={task.choices}
          answer={task.answer}
          picked={checked ? picked : undefined}
          onPick={(choice) => {
            setPicked(choice);
            setChecked(true);
          }}
        />
      )}

      {task.kind === "order" && (
        <>
          <ul className="grid grid-cols-1 gap-2">
            {task.items.map((item, i) => {
              const place = list.indexOf(i);
              const wrong = checked && task.answer[i] !== place;
              return (
                <li key={i}>
                  <Button
                    variant="outline"
                    size="lg"
                    disabled={checked}
                    aria-pressed={place >= 0}
                    onClick={() =>
                      setList(
                        place < 0
                          ? [...list, i]
                          : list.filter((one) => one !== i),
                      )
                    }
                    className={cn(
                      "h-auto min-h-11 w-full justify-start gap-3 py-2 text-left text-base whitespace-normal disabled:opacity-100",
                      place >= 0 && !wrong && "border-action bg-selected",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-6 shrink-0 items-center justify-center rounded-xs border-[1.5px] text-sm tabular-nums",
                        wrong
                          ? "border-destructive text-destructive"
                          : place < 0
                            ? "border-dash border-dashed"
                            : "border-action text-action",
                      )}
                    >
                      {checked
                        ? task.answer[i] + 1
                        : place < 0
                          ? ""
                          : place + 1}
                    </span>
                    <span className={cn(SLIDES, "flex-1")}>
                      <QuestionText pieces={item} />
                    </span>
                  </Button>
                </li>
              );
            })}
          </ul>
          <p className="text-muted-foreground text-sm">
            {checked
              ? "The numbers show the right order."
              : "Tap them in order. Tap one again to take it back."}
          </p>
        </>
      )}

      {task.kind === "sort" && (
        <ul className="border-line divide-line divide-y border-y">
          {task.items.map((item, i) => (
            <li
              key={i}
              className="grid grid-cols-1 gap-2 py-3 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center"
            >
              <span id={id + i} className={cn(SLIDES, "text-base")}>
                <QuestionText pieces={item} />
              </span>
              <span
                role="group"
                aria-labelledby={id + i}
                className="flex flex-wrap gap-2"
              >
                {task.bins.map((bin, b) => {
                  const mine = list[i] === b;
                  const answer = checked && task.answer[i] === b;
                  return (
                    <Button
                      key={b}
                      variant="outline"
                      disabled={checked}
                      aria-pressed={mine}
                      onClick={() => setList(list.with(i, b))}
                      className={cn(
                        "h-auto min-h-11 max-w-full text-base whitespace-normal disabled:opacity-100",
                        (checked ? answer : mine) &&
                          "border-action bg-selected text-action",
                        checked && !answer && !mine && "opacity-50!",
                      )}
                    >
                      <QuestionText pieces={bin} />
                      {answer && <Check aria-label="right" />}
                      {checked && mine && !answer && (
                        <X aria-label="wrong" className="text-destructive" />
                      )}
                    </Button>
                  );
                })}
              </span>
            </li>
          ))}
        </ul>
      )}

      {checked ? (
        <div
          aria-live="polite"
          className="grid grid-cols-1 justify-items-start gap-4"
        >
          <p className={cn(SLIDES, "w-full max-w-prose text-base")}>
            <strong className="font-semibold">
              {right
                ? "That is right. "
                : task.kind === "number"
                  ? "Not quite. It is " + tidy(task.answer) + ". "
                  : "Not quite. "}
            </strong>
            <QuestionText pieces={task.why} />
          </p>
          {!locked && (
            <Button autoFocus onClick={() => onNext(given)}>
              {right ? (last ? "Finish" : "Next") : "Try it again later"}{" "}
              <ArrowRight aria-hidden />
            </Button>
          )}
        </div>
      ) : (
        task.kind !== "choice" && (
          <Button
            className="justify-self-start"
            disabled={!ready}
            onClick={() => setChecked(true)}
          >
            Check
          </Button>
        )
      )}
    </div>
  );
}

/** Four figures are enough to compare with. */
const tidy = (value: number) => String(Number(value.toPrecision(4)));

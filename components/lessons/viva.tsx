"use client";

import { useState } from "react";
import QuestionText from "@/components/questions/question-text";
import { Button } from "@/components/ui/button";
import type { ReadyLesson } from "@/lib/lessons/lessons";

/** Questions of the board. Those that did not go well come back at the end. */
export default function Viva({
  questions,
  onFinish,
}: {
  questions: ReadyLesson["viva"];
  onFinish: () => void;
}) {
  const [queue, setQueue] = useState(() => questions.map((_, i) => i));
  const [open, setOpen] = useState(false);
  const at = queue[0];
  if (at === undefined)
    return (
      <p className="text-section">
        You answered all {questions.length} questions.
      </p>
    );
  const next = (rest: number[]) => {
    setOpen(false);
    setQueue(rest);
    if (!rest.length) onFinish();
  };
  return (
    <section aria-label="Viva" className="grid grid-cols-1 gap-4">
      <p className="text-muted-foreground text-sm tabular-nums">
        {queue.length} {queue.length === 1 ? "question" : "questions"} left
      </p>
      <p className="text-section max-w-prose">
        <QuestionText pieces={questions[at].ask} />
      </p>
      {open ? (
        <>
          <div aria-live="polite" className="max-w-prose text-lg">
            <QuestionText pieces={questions[at].say} />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button autoFocus onClick={() => next(queue.slice(1))}>
              I said that
            </Button>
            <Button
              variant="outline"
              onClick={() => next([...queue.slice(1), at])}
            >
              Ask me again later
            </Button>
          </div>
        </>
      ) : (
        <>
          <p className="max-w-prose text-base">
            Answer it aloud, in one or two sentences. Then compare.
          </p>
          <Button className="justify-self-start" onClick={() => setOpen(true)}>
            Show an answer
          </Button>
        </>
      )}
    </section>
  );
}

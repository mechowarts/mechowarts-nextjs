"use client";

import { useState } from "react";
import QuestionText from "@/components/questions/question-text";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { ReadyWritten } from "@/lib/lessons/lessons";
import { cn } from "@/lib/utils";
import { SLIDES } from "./choices";
import { Drawing } from "./stage";

/** Questions to answer on paper, and then to mark. */
export default function Written({
  questions,
  finished,
  onFinish,
}: {
  questions: ReadyWritten[];
  finished: boolean;
  onFinish: () => void;
}) {
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);
  const [got, setGot] = useState<number[]>([]);
  const { ask, guide, figure } = questions[at % questions.length];
  const total = guide.reduce((sum, { marks }) => sum + marks, 0);
  const marks = got.reduce((sum, i) => sum + guide[i].marks, 0);
  const another = () => {
    setAt(at + 1);
    setOpen(false);
    setGot([]);
  };
  return (
    <section aria-label="Write an answer" className="grid grid-cols-1 gap-6">
      <div className="grid grid-cols-1 gap-2">
        <div className={cn(SLIDES, "max-w-prose text-lg")}>
          <QuestionText pieces={ask} />
        </div>
        <p className="text-muted-foreground text-sm">
          {total} {total === 1 ? "mark" : "marks"}
          {!open &&
            `. Write it on paper, the way you would in an exam. ${total} minutes is a good time.`}
        </p>
      </div>
      {open ? (
        <>
          <div className="border-line grid grid-cols-1 gap-6 border-t pt-6">
            {figure && (
              <Drawing
                shapes={figure.shapes}
                label={figure.label}
                className="mx-0 max-w-xl"
              />
            )}
            <fieldset className="grid max-w-prose min-w-0 grid-cols-1 content-start gap-1">
              <legend className="text-section mb-2">
                Tick what your answer has
              </legend>
              {guide.map(({ marks, text }, i) => (
                <label
                  key={i}
                  className="hover:bg-muted flex min-h-11 cursor-pointer items-start gap-3 rounded-md px-2 py-2 text-base"
                >
                  <Checkbox
                    className="mt-1"
                    checked={got.includes(i)}
                    onCheckedChange={(on) =>
                      setGot(on ? [...got, i] : got.filter((one) => one !== i))
                    }
                  />
                  <span className={cn(SLIDES, "flex-1")}>
                    <QuestionText pieces={text} />
                  </span>
                  <span className="text-muted-foreground shrink-0 text-sm tabular-nums">
                    {marks}
                  </span>
                </label>
              ))}
              <p className="text-muted-foreground mt-2 text-sm">
                This split is ours. Your teacher may mark it another way.
              </p>
            </fieldset>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {!finished && (
              <Button onClick={onFinish}>
                I got {marks} of {total}
              </Button>
            )}
            {questions.length > 1 && (
              <Button variant="ghost" onClick={another}>
                Try another one
              </Button>
            )}
          </div>
        </>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setOpen(true)}>Mark my answer</Button>
          {questions.length > 1 && (
            <Button variant="ghost" onClick={another}>
              Give me another one
            </Button>
          )}
        </div>
      )}
    </section>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import QuestionText from "@/components/questions/question-text";
import { Button } from "@/components/ui/button";
import type { ReadyStop } from "@/lib/lessons/lessons";
import { cn } from "@/lib/utils";
import Choices, { SLIDES } from "./choices";

/** One question in the middle of a lesson. A wrong answer costs nothing. */
export default function QuickCheck({
  check: { question, choices, answer, because },
  onDone,
}: {
  check: ReadyStop;
  onDone: () => void;
}) {
  const [picked, setPicked] = useState<number>();
  const box = useRef<HTMLElement>(null);
  // The lesson stopped by itself, so bring what it asks into view.
  useEffect(() => box.current?.focus(), []);
  const known = picked !== undefined;
  return (
    <section
      ref={box}
      tabIndex={-1}
      aria-label="Quick question"
      className="grid grid-cols-1 gap-4 outline-none"
    >
      <p className={cn(SLIDES, "text-section")}>
        <QuestionText pieces={question} />
      </p>
      <Choices
        choices={choices}
        answer={answer}
        picked={picked}
        onPick={setPicked}
      />
      {known && (
        <div
          aria-live="polite"
          className="grid grid-cols-1 justify-items-start gap-4"
        >
          <p className={cn(SLIDES, "w-full max-w-prose text-base")}>
            <strong className="font-semibold">
              {picked === answer ? "That is right. " : "Not quite. "}
            </strong>
            <QuestionText pieces={because} />
          </p>
          {/* Focused, so that it is in view and Enter goes on. */}
          <Button autoFocus onClick={onDone}>
            Go on <ArrowRight aria-hidden />
          </Button>
        </div>
      )}
    </section>
  );
}

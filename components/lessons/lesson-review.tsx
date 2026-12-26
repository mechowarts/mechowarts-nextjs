"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import { Button } from "@/components/ui/button";
import { finishReview } from "@/lib/lessons/actions";
import type { ReadyLesson } from "@/lib/lessons/lessons";
import type { Given } from "@/lib/lessons/tasks";
import { formatDayPhrase, todayInDhaka } from "@/lib/schedule/dates";
import { cn } from "@/lib/utils";
import { ABOVE_TABS, useInView } from "./bring-into-view";
import EquationScene from "./equation-to-circuit";
import Player from "./player";
import Practice from "./practice";
import Viva from "./viva";

/** A finished lesson for a minute: its short version, and two questions. */
export default function LessonReview({
  lesson,
  back,
}: {
  /** Made by `readyReview`. */
  lesson: ReadyLesson;
  /** The page of its course. */
  back: string;
}) {
  const [heard, setHeard] = useState(false);
  const [asking, setAsking] = useState(false);
  const [answers, setAnswers] = useState<Given[]>();
  /** What it paid, and the day it comes back. */
  const [saved, setSaved] = useState<{ xp: number; back?: string }>();
  const action = useScheduleAction();
  const box = useRef<HTMLDivElement>(null);
  const next = useInView(heard);
  const problem = useInView(action.error);
  // The button that was pressed is gone, so the keyboard goes on from here.
  useEffect(() => {
    if (asking) box.current?.focus();
  }, [asking, saved]);

  const finish = (answers: Given[]) => {
    setAnswers(answers);
    void action.run(
      () => finishReview({ lesson: lesson.id, seed: lesson.seed, answers }),
      setSaved,
    );
  };

  return (
    <div
      ref={box}
      tabIndex={-1}
      className="lesson grid grid-cols-1 gap-6 outline-none"
    >
      {saved ? (
        <div role="status" className="grid justify-items-start gap-4">
          <div className="grid gap-1">
            <p className="text-section">
              {saved.xp
                ? `Done. You earned ${saved.xp} XP.`
                : "Done. It has already paid its XP."}
            </p>
            <p className="text-base">
              {saved.back
                ? `It comes back ${formatDayPhrase(todayInDhaka(), saved.back)}.`
                : "That was the last time. It does not come back."}
            </p>
          </div>
          <Button asChild>
            <Link href={back}>Back to the course</Link>
          </Button>
        </div>
      ) : !asking ? (
        <>
          <Player
            lesson={lesson}
            Scene={
              lesson.id === "equation-to-circuit" ? EquationScene : undefined
            }
            finished={heard}
            onFinish={() => setHeard(true)}
          />
          <div ref={next} className={ABOVE_TABS}>
            <Button
              variant={heard ? "default" : "outline"}
              onClick={() => setAsking(true)}
            >
              Answer two questions <ArrowRight aria-hidden />
            </Button>
          </div>
        </>
      ) : lesson.practice.length ? (
        <Practice tasks={lesson.practice} finished={false} onFinish={finish} />
      ) : (
        <Viva questions={lesson.viva} onFinish={() => finish([])} />
      )}

      {action.error && (
        <div
          ref={problem}
          className={cn("grid justify-items-start gap-2", ABOVE_TABS)}
        >
          <ActionError error={action.error} />
          {answers && (
            <Button
              variant="outline"
              disabled={action.pending}
              onClick={() => finish(answers)}
            >
              Save it again
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

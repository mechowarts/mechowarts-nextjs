"use client";

import { useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { finishStep } from "@/lib/lessons/actions";
import type { Practised } from "@/lib/lessons/check";
import type { ReadyLesson, Step } from "@/lib/lessons/lessons";
import type { Values } from "@/lib/lessons/types";
import { counted } from "@/lib/schedule/names";
import { cn } from "@/lib/utils";
import { ABOVE_TABS, useInView } from "./bring-into-view";
import BuildCircuit from "./build-circuit";
import EquationScene from "./equation-to-circuit";
import Player from "./player";
import Practice from "./practice";
import Viva from "./viva";
import WriteAnswer from "./write-answer";
import Written from "./written";

/** Brings the playables of every course, so it waits until they are needed. */
const Play = dynamic(() => import("./play"), {
  loading: () => <Skeleton className="h-96 rounded-xl" />,
});

/** The first lesson has a stage, circuits and an answer of its own. */
const OWN = "equation-to-circuit";

type Place = Step | "past";
/** What `finishStep` gives. */
type Finished = {
  xp: number;
  learned: string[];
  left?: { topic: string; lessons: number };
};

/** The steps of a lesson, one at a time. */
export default function LessonPlan({
  lesson: fresh,
  done: before,
  past,
  back,
  next: nextLesson,
}: {
  lesson: ReadyLesson;
  done: Step[];
  /** Questions of real papers, when there are any. */
  past?: ReactNode;
  /** The page of the course. */
  back: string;
  /** The next lesson of the course that is not finished. */
  next?: { href: string; title: string };
}) {
  // Saving a step loads the page again. The questions on it have to stay.
  const [lesson] = useState(fresh);
  const own = lesson.id === OWN;
  const names: Record<Place, string> = {
    watch: "Watch",
    build: own ? "Build" : "Practise",
    write: lesson.viva.length ? "Viva" : "Write",
    past: "Past questions",
  };
  const plan: Place[] = ["watch", "build", "write"];
  if (past) plan.push("past");
  const [done, setDone] = useState<Place[]>(before);
  const [at, setAt] = useState<Place>(
    () =>
      plan.find((place) => !before.includes(place as Step)) ??
      (past ? "past" : "watch"),
  );
  /** What was just finished, what it paid, and the topics it completed. */
  const [news, setNews] = useState<Finished & { step: Step }>();
  const result = useInView(news);
  /** The step they went to. It starts at its top, also from a button below. */
  const [opened, setOpened] = useState<Place>();
  const steps = useInView(opened);
  /** What the server did not get, so that nobody has to do it twice. */
  const [unsaved, setUnsaved] = useState<() => void>();
  const action = useScheduleAction();
  const problem = useInView(action.error);
  // Decided once, so that finishing the lesson does not swap it for its recap.
  const [remember] = useState(before.includes("watch"));

  const finish = (step: Step, practised?: Practised) => {
    setUnsaved(() => () => finish(step, practised));
    void action.run(
      () => finishStep({ lesson: lesson.id, step, practised }),
      (result) => {
        setUnsaved(undefined);
        setDone((now) => [...new Set([...now, step])]);
        setNews({ xp: 0, learned: [], ...result, step });
      },
    );
  };
  const open = (place: Place) => {
    setAt(place);
    setOpened(place);
    setNews(undefined);
  };
  const finished = news?.step === at;
  const next = plan[plan.indexOf(at) + 1];

  return (
    <div className="lesson grid grid-cols-1 gap-6">
      <ol
        ref={steps}
        data-guide="lesson-steps"
        aria-label="Steps of this lesson"
        className="border-line flex scroll-mt-4 border-b sm:gap-1"
      >
        {plan.map((place, i) => (
          // All of them fit on a phone, with the name below the number.
          <li key={place} className="max-sm:min-w-0 max-sm:flex-auto">
            <button
              type="button"
              aria-current={place === at ? "step" : undefined}
              onClick={() => open(place)}
              className={cn(
                "-mb-px flex min-h-11 items-center gap-2 border-b-2 px-3 text-base max-sm:h-full max-sm:w-full max-sm:flex-col max-sm:gap-1 max-sm:px-1 max-sm:pb-2 max-sm:text-sm",
                place === at
                  ? "border-action text-action font-semibold"
                  : "hover:border-line border-transparent",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "flex size-5 items-center justify-center rounded-xs border-[1.5px] text-sm font-normal tabular-nums",
                  done.includes(place)
                    ? "border-earned bg-earned text-white dark:text-black"
                    : "border-dash text-ink border-dashed",
                )}
              >
                {done.includes(place) ? (
                  <Check className="size-3.5" strokeWidth={3} />
                ) : (
                  i + 1
                )}
              </span>
              {place === "watch" && remember ? "Remember" : names[place]}
              {done.includes(place) && <span className="sr-only">, done</span>}
            </button>
          </li>
        ))}
      </ol>

      {at === "watch" ? (
        <Player
          lesson={lesson}
          Scene={own ? EquationScene : undefined}
          from={remember ? lesson.recap : 0}
          finished={finished}
          open={!done.includes("watch")}
          onFinish={() => finish("watch")}
        />
      ) : at === "build" ? (
        own ? (
          <BuildCircuit
            hints={lesson.goals.map(({ hint }) => hint)}
            finished={finished}
            onFinish={(circuits) =>
              finish("build", {
                seed: lesson.seed,
                answers: [],
                settings: [],
                circuits,
              })
            }
          />
        ) : (
          <Practise
            lesson={lesson}
            finished={finished}
            onFinish={(practised) => finish("build", practised)}
          />
        )
      ) : at === "write" ? (
        lesson.viva.length ? (
          <Viva questions={lesson.viva} onFinish={() => finish("write")} />
        ) : own ? (
          <WriteAnswer
            seed={lesson.paper}
            finished={finished}
            onFinish={() => finish("write")}
          />
        ) : (
          <Written
            questions={lesson.written}
            finished={finished}
            onFinish={() => finish("write")}
          />
        )
      ) : (
        past
      )}

      {action.error && (
        <div
          ref={problem}
          className={cn("grid justify-items-start gap-2", ABOVE_TABS)}
        >
          <ActionError error={action.error} />
          {unsaved && (
            <Button
              variant="outline"
              disabled={action.pending}
              onClick={unsaved}
            >
              Save it again
            </Button>
          )}
        </div>
      )}
      {(finished || at === "past") && (
        <div
          ref={result}
          className={cn(
            "border-line flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t pt-4",
            ABOVE_TABS,
          )}
        >
          <p role="status" className="text-base">
            {finished
              ? (news.xp
                  ? `Finished. You earned ${news.xp} XP.`
                  : "Finished again. This step has already paid its XP.") +
                nowLearned(news)
              : nextLesson && "Next lesson: " + nextLesson.title}
          </p>
          {next ? (
            <Button onClick={() => open(next)}>
              Next: {names[next].toLowerCase()} <ArrowRight aria-hidden />
            </Button>
          ) : (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Link href={back} className="section-link text-base">
                Back to the course
              </Link>
              {nextLesson && (
                <Button asChild>
                  <Link href={nextLesson.href}>
                    Next lesson <ArrowRight aria-hidden />
                  </Link>
                </Button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** What a finished step did for the syllabus. */
function nowLearned({ learned: topics, left }: Finished) {
  if (left)
    return ` ${counted(left.lessons, "more lesson")} ${left.lessons > 1 ? "finish" : "finishes"} the topic ${left.topic}.`;
  if (!topics.length) return "";
  return topics.length > 2
    ? ` ${topics.length} topics are ticked as learned in your syllabus.`
    : ` ${topics.join(" and ")} ${topics.length > 1 ? "are" : "is"} ticked as learned in your syllabus.`;
}

/** Something to play with, if the lesson has it, and then the questions. */
function Practise({
  lesson: { id, goals, practice, seed },
  finished,
  onFinish,
}: {
  lesson: ReadyLesson;
  finished: boolean;
  onFinish: (practised: Practised) => void;
}) {
  const [settings, setSettings] = useState<Values[]>([]);
  if (goals.length && !settings.length)
    return (
      <Play
        id={id}
        goals={goals}
        onDone={(all) => {
          setSettings(all);
          if (!practice.length) onFinish({ seed, answers: [], settings: all });
        }}
      />
    );
  return (
    <Practice
      tasks={practice}
      finished={finished}
      onFinish={(answers) => onFinish({ seed, answers, settings })}
    />
  );
}

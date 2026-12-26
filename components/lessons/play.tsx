"use client";

import { useId, useState } from "react";
import { ArrowRight } from "lucide-react";
import QuestionText from "@/components/questions/question-text";
import { Button } from "@/components/ui/button";
import { shapesOf } from "@/lib/lessons/draw";
import type { ReadyLesson } from "@/lib/lessons/lessons";
import { plays } from "@/lib/lessons/plays";
import type { Values } from "@/lib/lessons/types";
import { cn } from "@/lib/utils";
import { SLIDES } from "./choices";
import { Drawing } from "./stage";

/** R_A and V_{out} with real small letters. */
const Name = ({ children }: { children: string }) =>
  children
    .split(/_(\{[^}]*\}|[\p{L}\d]+)/u)
    .map((part, i) =>
      i % 2 ? <sub key={i}>{part.replace(/[{}]/g, "")}</sub> : part,
    );

/** Something to move until it does what is asked. */
export default function Play({
  id,
  goals,
  onDone,
}: {
  id: string;
  goals: ReadyLesson["goals"];
  onDone: (settings: Values[]) => void;
}) {
  const play = plays[id];
  const label = useId();
  const [values, setValues] = useState<Values>(() =>
    Object.fromEntries(play.knobs.map((knob) => [knob.id, knob.start])),
  );
  const [settings, setSettings] = useState<Values[]>([]);
  const [hint, setHint] = useState(false);
  const at = settings.length;
  const right = play.goals[at].done(values);
  const { draw, read, label: shows } = play.show(values);

  return (
    <section aria-label="Try it" className="grid grid-cols-1 gap-6">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <p className={cn(SLIDES, "text-section max-w-prose")}>
          <QuestionText pieces={goals[at].ask} />
        </p>
        <p className="text-muted-foreground text-sm tabular-nums">
          {at + 1} of {goals.length}
        </p>
      </div>
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-10">
        <Drawing shapes={shapesOf(draw)} label={shows} className="max-w-2xl" />
        <div className="grid gap-2 lg:gap-4">
          <dl
            aria-live="polite"
            className="flex flex-wrap gap-x-6 gap-y-1 pb-2 text-base"
          >
            {read.map(([name, value]) => (
              <div key={name} className="flex gap-2">
                <dt className="text-muted-foreground">
                  <Name>{name}</Name>
                </dt>
                <dd className="font-semibold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          {play.knobs.map((knob) => {
            const value =
              Number(values[knob.id].toFixed(4)) +
              (knob.unit ? " " + knob.unit : "");
            return (
              <div key={knob.id} className="grid gap-1">
                <label
                  htmlFor={label + knob.id}
                  className="flex justify-between text-base"
                >
                  <span>
                    <Name>{knob.name}</Name>
                  </span>
                  <span className="font-semibold tabular-nums">{value}</span>
                </label>
                <input
                  id={label + knob.id}
                  type="range"
                  min={knob.from}
                  max={knob.to}
                  step={knob.step}
                  value={values[knob.id]}
                  aria-valuetext={value}
                  onChange={(event) =>
                    setValues({
                      ...values,
                      [knob.id]: Number(event.target.value),
                    })
                  }
                  className="accent-action h-11 w-full cursor-pointer lg:h-8"
                />
              </div>
            );
          })}
        </div>
      </div>
      <div className="border-line grid gap-4 border-t pt-4">
        {hint && !right && (
          <p className={cn(SLIDES, "max-w-prose text-base")}>
            <QuestionText pieces={goals[at].hint} />
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <Button
            disabled={!right}
            onClick={() => {
              const all = [...settings, values];
              setHint(false);
              if (all.length === goals.length) onDone(all);
              else setSettings(all);
            }}
          >
            {right ? "That is it. Next" : "Next"} <ArrowRight aria-hidden />
          </Button>
          {!right && !hint && (
            <Button variant="ghost" onClick={() => setHint(true)}>
              Give me a hint
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}

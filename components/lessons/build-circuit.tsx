"use client";

import { useId, useState } from "react";
import { ArrowRight } from "lucide-react";
import QuestionText from "@/components/questions/question-text";
import { Button } from "@/components/ui/button";
import {
  builtFrom,
  RESISTORS,
  rounds,
  solves,
  START,
  termsOf,
  type Chosen,
  type Round,
} from "@/lib/lessons/op-amp";
import type { Piece } from "@/lib/questions/formulas";
import Equation from "./equation";
import OpAmpCircuit, { type Drawn } from "./op-amp-circuit";

type Name = Round["choose"][number];

const startOf = (round: Round): Chosen =>
  Object.fromEntries(round.choose.map((name) => [name, START]));

const kilohms = (value?: number) => value + " kΩ";

/** The names a student writes: the first minus term isn't always V2. */
function namesOf(round: Round): Record<Name, string> {
  const first = round.wanted.plus ? 2 : 1;
  return {
    minus1: "R_" + first,
    minus2: "R_" + (first + 1),
    ground: "R_g",
    top: "R_a",
    bottom: "R_b",
  };
}

function drawn(round: Round, chosen: Chosen): Drawn {
  const names = namesOf(round);
  const first = round.wanted.plus ? 2 : 1;
  const resistor = (name: Name) => ({
    name: names[name],
    value: kilohms(chosen[name]),
  });
  return {
    minus: round.wanted.minus.map((_, i) => ({
      source: "V_" + (first + i),
      ...resistor(i ? "minus2" : "minus1"),
    })),
    ground: chosen.ground ? resistor("ground") : undefined,
    feedback: { name: "R_f", value: kilohms(round.feedback) },
    plus:
      round.plus === "divider"
        ? {
            kind: "divider",
            source: "V_1",
            top: resistor("top"),
            bottom: resistor("bottom"),
          }
        : round.plus === "straight"
          ? { kind: "straight", source: "V_1" }
          : { kind: "ground" },
  };
}

/** Choose the resistors of three circuits, and see what each one works out. */
export default function BuildCircuit({
  hints,
  finished,
  onFinish,
}: {
  /** One for each circuit, already drawn. */
  hints: Piece[][];
  finished: boolean;
  onFinish: (answers: Chosen[]) => void;
}) {
  const [answers, setAnswers] = useState(() => rounds.map(startOf));
  const [at, setAt] = useState(0);
  const [hint, setHint] = useState(false);
  const id = useId();
  const round = rounds[at];
  const chosen = answers[at];
  const circuit = builtFrom(round, chosen)!;
  const right = solves(circuit, round.wanted);
  const names = namesOf(round);
  const last = at === rounds.length - 1;

  return (
    <section aria-label="Build the circuit" className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <p className="text-section">
          Make it solve <Equation terms={round.wanted} />
        </p>
        <p className="text-muted-foreground text-sm tabular-nums">
          Circuit {at + 1} of {rounds.length}
        </p>
      </div>
      <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-10">
        <OpAmpCircuit
          circuit={drawn(round, chosen)}
          label="Your circuit. Its values are in the sliders."
          className="max-w-2xl"
        />
        <div className="grid gap-2 lg:gap-5">
          {/* Next to the drawing, so that a phone shows it while you slide. */}
          <p aria-live="polite" className="pb-2 text-lg">
            {right ? "That is it: " : "Yours solves "}
            <Equation terms={termsOf(circuit)} wanted={round.wanted} />
          </p>
          {round.choose.map((name) => {
            const [letter, sub] = names[name].split("_");
            return (
              <div key={name} className="grid gap-1">
                <label
                  htmlFor={id + name}
                  className="flex justify-between text-base"
                >
                  <span>
                    {letter}
                    <sub>{sub}</sub>
                  </span>
                  <span className="font-semibold tabular-nums">
                    {kilohms(chosen[name])}
                  </span>
                </label>
                <input
                  id={id + name}
                  type="range"
                  min={0}
                  max={RESISTORS.length - 1}
                  value={RESISTORS.indexOf(chosen[name]!)}
                  aria-valuetext={kilohms(chosen[name])}
                  onChange={(event) =>
                    setAnswers(
                      answers.with(at, {
                        ...chosen,
                        [name]: RESISTORS[Number(event.target.value)],
                      }),
                    )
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
          <p className="max-w-prose text-base">
            <QuestionText pieces={hints[at]} />
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          {!finished && (
            <Button
              disabled={!right}
              onClick={() => {
                if (last) return onFinish(answers);
                setAt(at + 1);
                setHint(false);
              }}
            >
              {last ? "Finish" : "Next circuit"} <ArrowRight aria-hidden />
            </Button>
          )}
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

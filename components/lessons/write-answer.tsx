"use client";

import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { newDrill, tidy, type Drill } from "@/lib/lessons/op-amp";
import { randomFrom } from "@/lib/lessons/tasks";
import Equation, { WithNames } from "./equation";
import OpAmpCircuit from "./op-amp-circuit";

/** What earns the marks of an answer. The split is ours, not a teacher's. */
function guide({ wanted, circuit, gain }: Drill) {
  const [first, second] = circuit.minus;
  const { top, bottom } = circuit.plus as { top: number; bottom: number };
  const [one, two] = wanted.minus.map((term) => -term);
  return [
    {
      marks: 2,
      text: `Minus terms on the minus input: Rf = ${circuit.feedback} kΩ, R2 = ${tidy(first)} kΩ and R3 = ${tidy(second)} kΩ. Other values are right too, as long as Rf/R2 = ${tidy(one)} and Rf/R3 = ${tidy(two)}.`,
    },
    { marks: 1, text: `N = 1 + ${tidy(one)} + ${tidy(two)} = ${gain}` },
    {
      marks: 2,
      text: `A divider of ${bottom}/${gain} for V1, such as Ra = ${top} kΩ and Rb = ${bottom} kΩ`,
    },
    { marks: 2, text: "A clear figure with every name and value on it" },
    {
      marks: 1,
      text: `The check: V1 alone gives ${gain} × ${bottom}/${gain} = ${bottom}`,
    },
  ];
}
const TOTAL = 8;

/** A new question like the one in the test, to write out and mark. */
export default function WriteAnswer({
  seed,
  finished,
  onFinish,
}: {
  /** The same seed asks the same questions, in the same order. */
  seed: number;
  finished: boolean;
  onFinish: () => void;
}) {
  const [rand] = useState(() => randomFrom(seed));
  const [drill, setDrill] = useState<Drill>();
  const [open, setOpen] = useState(false);
  const [got, setGot] = useState<number[]>([]);

  const start = () => {
    setDrill(newDrill(rand));
    setOpen(false);
    setGot([]);
  };

  if (!drill)
    return (
      <section
        aria-label="Write an answer"
        className="grid justify-items-start gap-4"
      >
        <p className="max-w-prose text-base">
          You get a new equation. Write the full answer on paper, the way you
          would in the test, and then mark it yourself. It is worth {TOTAL}{" "}
          marks, so take about {TOTAL} minutes.
        </p>
        <Button onClick={start}>Give me a question</Button>
      </section>
    );

  const parts = guide(drill);
  const marks = got.reduce((sum, i) => sum + parts[i].marks, 0);
  const { top, bottom } = drill.circuit.plus as { top: number; bottom: number };
  return (
    <section aria-label="Write an answer" className="grid gap-6">
      <div className="grid gap-2">
        <p className="text-lg">
          The output of a system is <Equation terms={drill.wanted} />. Design it
          with one op-amp, and give the value of every resistor.
        </p>
        <p className="text-muted-foreground text-sm">{TOTAL} marks</p>
      </div>
      {open ? (
        <>
          <div className="border-line grid gap-6 border-t pt-6 lg:grid-cols-2 lg:gap-10">
            <OpAmpCircuit
              label="One right answer, with its values."
              circuit={{
                minus: drill.circuit.minus.map((value, i) => ({
                  source: "V_" + (i + 2),
                  name: "R_" + (i + 2),
                  value: tidy(value) + " kΩ",
                })),
                feedback: { name: "R_f", value: "60 kΩ" },
                plus: {
                  kind: "divider",
                  source: "V_1",
                  top: { name: "R_a", value: top + " kΩ" },
                  bottom: { name: "R_b", value: bottom + " kΩ" },
                },
              }}
            />
            <fieldset className="grid content-start gap-1">
              <legend className="text-section mb-2">
                Tick what your answer has
              </legend>
              {parts.map(({ marks, text }, i) => (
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
                  <span className="flex-1">
                    <WithNames>{text}</WithNames>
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
                I got {marks} of {TOTAL}
              </Button>
            )}
            <Button variant="ghost" onClick={start}>
              Try another one
            </Button>
          </div>
        </>
      ) : (
        <Button className="justify-self-start" onClick={() => setOpen(true)}>
          Mark my answer
        </Button>
      )}
    </section>
  );
}

import { arrow, box, graph, text } from "@/lib/lessons/draw";
import { choice, number, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { area, axes, sticks, type Frame } from "./parts";

const clean = (t: number) => 5 + 2.6 * Math.sin(0.9 * t - 0.6);
const rough = (t: number) =>
  0.5 * Math.sin(23 * t) + 0.45 * Math.sin(37 * t + 1) * Math.sin(3.1 * t);

const left = [30, 60, 280, 270] as [number, number, number, number];
const right = [380, 60, 270, 270] as [number, number, number, number];
const evenFrame: Frame = { at: left, x: [-5, 5], y: [-1.4, 1.4], xName: "t" };
const oddFrame: Frame = { at: right, x: [-5, 5], y: [-1.4, 1.4], xName: "t" };

/** One row of the picture that adds two waves. */
const row = (top: number): Frame => ({
  at: [120, top, 510, 80],
  x: [0, 2],
  y: [-1, 1],
});
const six = (top: number): Frame => ({ ...row(top), x: [0, 6] });
const one = (t: number) => Math.sin(2 * Math.PI * t);
const root = (t: number) => Math.sin(2 * Math.PI * Math.SQRT2 * t);
const two = (t: number) => Math.sin(4 * Math.PI * t);
const three = (t: number) => Math.sin(6 * Math.PI * t);

const dies: Frame = { at: left, x: [0, 4], y: [0, 1.2], xName: "t" };
const lasts: Frame = { at: right, x: [0, 4], y: [0, 1.2], xName: "t" };
const fading = (t: number) => Math.exp(-1.3 * t);
const wave = (t: number) => Math.sin((Math.PI / 1.1) * t) ** 2;

const lesson: Lesson = {
  id: "signal-types",
  course: "EEE 2297",
  title: "Signals: even or odd, periodic, energy or power",
  topics: ["Signals-classification"],
  asked:
    "In seven of the nine finals, for 2 to 4 marks a part, and in two class tests. Define the classes, then say which one a signal belongs to.",
  recap: "write",
  stages: {
    sensor: {
      label:
        "The voltage of a sensor against time. The signal is a smooth wave. Noise is a small, quick shake on top of it.",
      draw: [
        graph({
          at: [70, 50, 560, 290],
          x: [0, 10],
          y: [0, 10],
          xName: "time",
          yName: "volts",
          curves: [
            { f: clean, part: "signal", tone: "action" },
            { f: (t) => clean(t) + rough(t), part: "noise" },
          ],
        }),
        text(350, 105, "signal", { part: "signal", tone: "action" }),
        text(225, 285, "with noise", { part: "noise" }),
      ],
    },
    system: {
      label:
        "A motor as a system. A voltage goes in, which is the excitation. A speed comes out, which is the response.",
      draw: [
        text(95, 150, "voltage", { part: "in" }),
        text(95, 250, "x(t)", { part: "in" }),
        arrow(20, 200, 206, 200, { part: "in", tone: "action" }),
        box(210, 130, 240, 140, ["System", "(motor)"]),
        arrow(454, 200, 650, 200, { part: "out", tone: "action" }),
        text(560, 150, "speed", { part: "out" }),
        text(560, 250, "y(t)", { part: "out" }),
      ],
    },
    steps: {
      label:
        "Left, a smooth curve that has a value at every moment. Right, a row of sticks: values at some moments only.",
      draw: [
        graph({
          at: left,
          x: [0, 10],
          y: [0, 10],
          xName: "t",
          curves: [{ f: clean, part: "smooth", tone: "action" }],
        }),
        text(170, 50, "x(t)", { part: "smooth" }),
        axes({ at: right, x: [0, 10], y: [0, 10], xName: "n" }),
        sticks(
          { at: right, x: [0, 10], y: [0, 10] },
          [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [n, clean(n)]),
          { part: "samples", tone: "action" },
        ),
        text(515, 50, "x[n]", { part: "samples" }),
      ],
    },
    mirror: {
      label:
        "Left, a cosine: both halves are the same. Right, a sine: the left half is turned upside down.",
      draw: [
        graph({
          ...evenFrame,
          curves: [{ f: Math.cos, part: "even", tone: "action" }],
        }),
        text(65, 40, "even", { part: "even" }),
        graph({
          ...oddFrame,
          curves: [{ f: Math.sin, part: "odd", tone: "action" }],
        }),
        text(415, 40, "odd", { part: "odd" }),
      ],
    },
    triangle: {
      label:
        "A triangle with its top on the vertical axis. It reaches zero at minus a and at a.",
      draw: [
        graph({
          at: [70, 70, 540, 240],
          x: [-3, 3],
          y: [0, 1.2],
          xName: "t",
          xMarks: [
            [-2, "−a"],
            [2, "a"],
          ],
          curves: [
            {
              f: (t) => 1 - Math.abs(t) / 2,
              from: -2,
              to: 2,
              tone: "action",
            },
          ],
        }),
        text(385, 100, "1", { small: true }),
      ],
    },
    sum: {
      label:
        "Three waves below each other: two hertz, three hertz, and their sum. The sum starts again after one second.",
      draw: [
        text(55, 60, "2 Hz", { part: "one" }),
        graph({ ...row(20), curves: [{ f: two, part: "one" }] }),
        text(55, 180, "3 Hz", { part: "two" }),
        graph({ ...row(140), curves: [{ f: three, part: "two" }] }),
        text(55, 300, "sum", { part: "sum", tone: "action" }),
        graph({
          ...row(260),
          curves: [
            {
              f: (t) => (two(t) + three(t)) / 1.95,
              part: "sum",
              tone: "action",
            },
          ],
        }),
        arrow(250, 385, 122, 385, { part: "period" }),
        arrow(250, 385, 373, 385, { part: "period" }),
        text(470, 385, "T = 1 s", { part: "period" }),
      ],
    },
    never: {
      label:
        "Three waves below each other: one hertz, root two hertz, and their sum. The sum looks different everywhere.",
      draw: [
        text(55, 60, "1 Hz", { part: "one" }),
        graph({ ...six(20), curves: [{ f: one, part: "one" }] }),
        text(55, 180, "√2 Hz", { part: "two" }),
        graph({ ...six(140), curves: [{ f: root, part: "two" }] }),
        text(55, 300, "sum", { part: "sum", tone: "action" }),
        graph({
          ...six(260),
          curves: [
            {
              f: (t) => (one(t) + root(t)) / 2,
              part: "sum",
              tone: "action",
            },
          ],
        }),
        text(375, 385, "never the same again", { part: "sum" }),
      ],
    },
    heat: {
      label:
        "Left, the square of a signal that dies out. The area below it is finite. Right, the square of a wave that never ends. It has a steady average.",
      draw: [
        graph({
          ...dies,
          curves: [{ f: fading, part: "energy", tone: "action" }],
        }),
        area(dies, fading, [0, 3.2, 16], { part: "energy", tone: "soft" }),
        text(215, 90, "area = E", { part: "energy" }),
        graph({
          ...lasts,
          curves: [
            { f: wave, part: "power" },
            { f: () => 0.5, part: "power", dashed: true, tone: "action" },
          ],
        }),
        text(530, 40, "average = P", { part: "power", tone: "action" }),
        text(95, 40, "x^2(t)", { part: "energy" }),
      ],
    },
    kinds: {
      head: ["Signal", "Energy", "Average power"],
      rows: [
        ["Pulse, $e^{-at}u(t)$", "finite", "0"],
        ["Wave, $u(t)$", "$\\infty$", "finite"],
        ["Ramp, $e^{t}$", "$\\infty$", "$\\infty$"],
      ],
    },
    write: {
      head: ["The signal is", "when"],
      rows: [
        ["even", "$x(-t) = x(t)$"],
        ["odd", "$x(-t) = -x(t)$"],
        ["periodic", "$x(t + T) = x(t)$"],
        ["an energy signal", "$E$ is finite, $P = 0$"],
        ["a power signal", "${0 < P < \\infty}$"],
        ["causal", "$x(t) = 0$ for $t < 0$"],
      ],
    },
  },
  scenes: [
    {
      id: "idea",
      title: "What a signal is",
      lines: [
        {
          say: "A signal is something that changes, usually with time, and tells us something. The voltage of a temperature sensor is one.",
          cue: "sensor:signal",
        },
        {
          say: "Noise changes too, but nobody wants it. It tells us nothing, and it hides the signal.",
          cue: "sensor:noise",
        },
        {
          say: "It is random, so nobody can tell its next value. A signal that follows a formula is called deterministic.",
          cue: "sensor:signal,noise",
        },
        {
          say: "A system takes a signal in and gives another one out. The input is called excitation, and the output is called response.",
          cue: "system:in,out",
        },
        {
          say: "A continuous signal has a value at every moment. A discrete one has values only at certain steps, like samples in a computer.",
          cue: "steps:smooth,samples",
        },
      ],
    },
    {
      id: "mirror",
      title: "Even or odd",
      lines: [
        {
          say: "Fold the graph along the vertical axis. If the two halves cover each other, the signal is even, like a cosine.",
          cue: "mirror:even",
          formula: "x(-t) = x(t)",
        },
        {
          say: "If you also have to turn one half upside down, the signal is odd, like a sine.",
          cue: "mirror:odd",
          formula: "x(-t) = -x(t)",
        },
        {
          say: "To prove it, write minus t in the place of t. For a sine the minus comes out in front, so it is odd.",
          cue: "mirror:odd",
          formula: "\\sin(-t) = -\\sin t",
        },
        {
          say: "A triangle around zero is even. Only the size of t counts in it, so minus t gives the same height.",
          cue: "triangle",
          formula: "x(t) = 1 - \\dfrac{|t|}{a}",
        },
      ],
      stop: {
        question: "What is $x(t) = t \\sin t$?",
        choices: [
          "Odd, because a sine is odd",
          "Even",
          "Neither even nor odd",
          "Odd, because $t$ is odd",
        ],
        answer: 1,
        because:
          "$x(-t) = (-t)\\sin(-t) = (-t)(-\\sin t) = t\\sin t$. Two minus signs cancel, so odd times odd is even.",
      },
    },
    {
      id: "period",
      title: "Does it repeat?",
      lines: [
        {
          say: "A periodic signal repeats itself after a time T, forever.",
          cue: "sum:one",
          formula: "x(t + T) = x(t)",
        },
        {
          say: "Now add a wave of two hertz and a wave of three hertz. Does the sum repeat as well?",
          cue: "sum:one,two",
        },
        {
          say: "It does, after one second. That is the first moment when both waves have finished whole turns.",
          cue: "sum:sum,period",
        },
        {
          say: "So write down the frequencies, and find the biggest number that divides them all. One over it is the period.",
          cue: "sum:one,two,sum",
          formula:
            "f_0 = \\text{HCF}(2, 3) = 1 \\;\\Rightarrow\\; T = \\dfrac{1}{f_0}",
        },
        {
          say: "Sometimes no number divides both, as with one and root two. Then the sum never repeats.",
          cue: "never:sum",
          formula:
            "\\dfrac{\\sqrt 2}{1} \\ne \\dfrac{\\text{whole number}}{\\text{whole number}}",
        },
      ],
      stop: {
        question: "What is the period of $\\sin 8\\pi t + \\sin 12\\pi t$?",
        choices: ["0.25 s", "It never repeats", "0.5 s", "2 s"],
        answer: 2,
        because:
          "The frequencies are 4 Hz and 6 Hz. The biggest number that divides both is 2, so $T = 1/2$ s.",
      },
    },
    {
      id: "energy",
      title: "Energy or power",
      lines: [
        {
          say: "Think of the signal as a voltage across one ohm. Its square is then the power at each moment.",
          cue: "heat",
          formula: "p(t) = x^2(t)",
        },
        {
          say: "A signal that dies out gives a finite energy: the area under its square. We call it an energy signal.",
          cue: "heat:energy",
          formula: "E = \\displaystyle\\int_{-\\infty}^{\\infty} |x(t)|^2\\,dt",
        },
        {
          say: "A wave that never ends gives energy forever. But its average power is finite, so it is a power signal.",
          cue: "heat:power",
          formula:
            "P = \\displaystyle\\lim_{T\\to\\infty} \\frac{1}{T}\\int_{-T/2}^{T/2} |x(t)|^2\\,dt",
        },
        {
          say: "No signal is both. And some are neither: a ramp grows so fast that even its average is infinite.",
          cue: "kinds:3",
        },
      ],
      stop: {
        question:
          "The unit step $u(t)$ is 0 before $t = 0$, and 1 after it. What is it?",
        choices: [
          "A power signal, $P = 0.5$",
          "A power signal, $P = 1$",
          "An energy signal, $E = 1$",
          "Neither, because it never ends",
        ],
        answer: 0,
        because:
          "Its energy is infinite. The average goes over all time, before and after zero, and the step is on for half of it.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Start with the definition as a formula. Then test the signal with it.",
          cue: "write",
        },
        {
          say: "For even or odd, put in minus t, and compare with the signal you had.",
          cue: "write:2",
        },
        {
          say: "For the period, list the frequencies, and give the biggest number that divides them.",
          cue: "write:3",
        },
        {
          say: "For energy or power, look first: does it die out, or go on? Then work out the finite one.",
          cue: "write:5",
        },
        {
          say: "A causal signal is zero before time zero. Give an example with every class.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const top = rand.of([2, 4, 6]);
    const rate = rand.of([1, 2, 4]);
    const level = rand.of([1, 2, 3]);
    const peak = rand.of([2, 4, 6]);
    const [f1, f2, common] = rand.of([
      [4, 6, 2],
      [6, 10, 2],
      [8, 12, 4],
      [10, 15, 5],
      [12, 20, 4],
    ]);
    return [
      sort(
        rand,
        "Even, odd or neither?",
        {
          Even: ["$t^2 + 1$", "$\\cos 3t$"],
          Odd: ["$t^3$", "$\\sin 2t$"],
          Neither: ["$t^2 + t$"],
        },
        "Put $-t$ in. $t^2 + t$ becomes $t^2 - t$, which is neither the same nor the same with a minus.",
      ),
      number(
        `What is the period of $\\sin ${2 * f1}\\pi t + \\sin ${2 * f2}\\pi t$, in seconds?`,
        1 / common,
        "s",
        `The frequencies are ${f1} Hz and ${f2} Hz. The biggest number that divides both is ${common}, so $T = 1/${common} = ${1 / common}$ s.`,
      ),
      sort(
        rand,
        "Energy signal or power signal?",
        {
          Energy: ["$e^{-3t}u(t)$", "One pulse of 5 V that lasts 2 ms"],
          Power: ["$4\\cos 10t$", "$u(t)$"],
        },
        "What dies out or stops has a finite energy. What goes on evenly has a finite average power.",
      ),
      number(
        `Find the energy of $${top}e^{-${rate === 1 ? "" : rate}t}u(t)$, in joules. The resistance is 1 Ω.`,
        (top * top) / (2 * rate),
        "J",
        `$E = \\int_0^\\infty ${top * top}e^{-${2 * rate}t}\\,dt = ${top * top}/${2 * rate} = ${(top * top) / (2 * rate)}$ J.`,
      ),
      number(
        `Find the average power of $${level} + ${peak}\\sin 5t$, in watts. The resistance is 1 Ω.`,
        level * level + (peak * peak) / 2,
        "W",
        `The steady part gives $${level}^2 = ${level * level}$, and the wave gives half of its peak squared: $${peak}^2/2 = ${(peak * peak) / 2}$. Together ${level * level + (peak * peak) / 2} W.`,
      ),
      choice(
        rand,
        "What makes noise different from the signal it sits on?",
        [
          "It carries nothing that we want to know",
          "It does not change with time",
          "It always has a higher frequency",
          "It can’t be measured as a voltage",
        ],
        "Noise is a signal too, and its frequency can be low, such as the hum of the mains. We call it noise because we don’t want it.",
      ),
    ];
  },
  written: [
    (rand) => {
      const top = rand.of([3, 4, 5]);
      const rate = rand.of([1, 2, 5]);
      const peak = rand.of([4, 6, 10]);
      const e = (top * top) / (2 * rate);
      return {
        ask: `Define energy signal and power signal. Then classify $x_1(t) = ${top}e^{-${rate === 1 ? "" : rate}t}u(t)$ and $x_2(t) = ${peak}\\cos 20t$, and find the energy or the power of each.`,
        guide: [
          [
            1,
            "Energy signal: $E = \\int |x|^2 dt$ is finite and $P = 0$. Power signal: the average $P$ is finite and $E = \\infty$",
          ],
          [
            1,
            "$x_1$ dies out, so it is an energy signal. $x_2$ never ends, so it is a power signal",
          ],
          [
            1,
            `$E_1 = \\int_0^\\infty ${top * top}e^{-${2 * rate}t}\\,dt = ${Number(e.toFixed(3))}$ J`,
          ],
          [1, `$P_2 = ${peak}^2/2 = ${(peak * peak) / 2}$ W`],
        ],
      };
    },
    (rand) => {
      const [f1, f2, common] = rand.of([
        [6, 9, 3],
        [8, 10, 2],
        [10, 25, 5],
      ]);
      return {
        ask: `Is $y(t) = \\sin ${2 * f1}\\pi t + \\sin ${2 * f2}\\pi t$ periodic? If it is, find its period. Is it even or odd? Prove it.`,
        guide: [
          [
            1,
            `The frequencies are ${f1} Hz and ${f2} Hz, and $${f1}/${f2}$ is a fraction, so it is periodic`,
          ],
          [
            1,
            `The biggest number that divides both is ${common}, so $T = 1/${common}$ s`,
          ],
          [1, `$y(-t) = -\\sin ${2 * f1}\\pi t - \\sin ${2 * f2}\\pi t$`],
          [1, "This is $-y(t)$, so the signal is odd"],
        ],
      };
    },
  ],
  past: {
    test: [
      "cf229ba7-97e5-4cba-94f9-40a1b13a5f28",
      "4976374e-88e5-4585-9b06-42a1040b6945",
    ],
    final: [
      "435d072c-b431-43ff-ad32-6fd80efae1eb",
      "7c97c526-834d-42c4-8a4b-6a45bd2b01d6",
      "af3f27cb-961c-49e5-8d33-b38260cb1369",
      "2b5a29a4-f8b1-4ddb-a108-78df967676e3",
      "28f40e98-3d54-41ee-a343-74ddc438d302",
      "403e0c24-073a-44d7-aae9-fde323f0fb6b",
    ],
  },
};
export default lesson;

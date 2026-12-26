import { graph, line, placeIn, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { area, axes, pieces, type Frame } from "./parts";

const grow = (t: number) => 1.2 * Math.exp(0.3 * t);
const tamed = (t: number) => grow(t) * Math.exp(-t);

const tame: Frame = {
  at: [70, 60, 540, 280],
  x: [0, 6],
  y: [0, 4],
  xName: "t",
};
const plane: Frame = {
  at: [70, 60, 520, 300],
  x: [-3, 3],
  y: [-2, 2],
  xName: "σ",
};
const steps: Frame = {
  at: [70, 60, 540, 270],
  x: [0, 5],
  y: [-14, 14],
  xName: "t (s)",
  xMarks: [],
  yMarks: [10],
};
const slopes: Frame = {
  at: [70, 90, 540, 230],
  x: [0, 3.2],
  y: [0, 1.4],
  xName: "t (s)",
  xMarks: [1, 2],
  yMarks: [1],
};
const train: Frame = {
  at: [70, 90, 540, 230],
  x: [0, 6.6],
  y: [0, 1.4],
  xName: "t",
  xMarks: [[2, "T"]],
};
const tooth = (from: number): [number, number][] => [
  [from, 0],
  [from + 1, 1],
  [from + 2, 0],
];
const ends: Frame = {
  at: [80, 50, 530, 290],
  x: [0, 3],
  y: [0, 5],
  xName: "t",
  yMarks: [3, 4],
};

const lesson: Lesson = {
  id: "laplace-transform",
  course: "EEE 2297",
  title: "Laplace transform: waveforms, first and last value",
  topics: ["Properties"],
  asked:
    "In seven of the nine finals, for 2 to 5 marks a part, and in two class tests. Mostly the transform of a drawn waveform, or the first and last value.",
  recap: "write",
  stages: {
    tame: {
      label:
        "A signal that grows without end. Times a factor that dies out faster, it goes down to zero, and the area under it is finite.",
      draw: [
        graph({
          ...tame,
          curves: [{ f: grow, to: 4, part: "grow" }],
        }),
        text(345, 80, "f(t)", { part: "grow", at: "end" }),
        area(tame, tamed, [0, 5, 30], { part: "area", tone: "soft" }),
        graph({
          ...tame,
          xName: undefined,
          curves: [{ f: tamed, part: "tamed", tone: "action" }],
        }),
        text(270, 270, "e^{−σt} f(t)", {
          part: "tamed",
          tone: "action",
          at: "start",
        }),
      ],
    },
    plane: {
      label:
        "The plane of s. Sigma runs to the right, and j omega runs up. The Fourier transform lives only on the upright axis.",
      draw: [
        axes(plane),
        line(330, 60, 330, 360, { part: "axis", tone: "action" }),
        text(350, 50, "jω", { at: "start" }),
        text(310, 110, "Fourier", {
          part: "axis",
          tone: "action",
          at: "end",
        }),
        text(470, 140, "Laplace", { part: "all" }),
      ],
    },
    pairs: {
      head: ["In time", "In $s$"],
      rows: [
        ["$\\delta(t)$", "$1$"],
        ["$u(t)$", "$1/s$"],
        ["$t\\,u(t)$", "$1/s^2$"],
        ["$e^{-at}u(t)$", "$1/(s + a)$"],
        ["$\\sin \\omega t$", "$\\omega/(s^2 + \\omega^2)$"],
        ["$\\cos \\omega t$", "$s/(s^2 + \\omega^2)$"],
      ],
    },
    ring: {
      label: "A sine that dies out between two curves that go down to zero.",
      draw: [
        graph({
          at: [70, 50, 540, 300],
          x: [0, 6],
          y: [-1.1, 1.1],
          xName: "t",
          curves: [
            {
              f: (t) => Math.exp(-0.5 * t),
              dashed: true,
              tone: "soft",
              part: "edge",
            },
            {
              f: (t) => -Math.exp(-0.5 * t),
              dashed: true,
              tone: "soft",
              part: "edge",
            },
            {
              f: (t) => Math.exp(-0.5 * t) * Math.sin(5 * t),
              tone: "action",
              part: "wave",
            },
          ],
        }),
        text(250, 90, "e^{−at}", { part: "edge", at: "start" }),
      ],
    },
    steps: {
      label:
        "A pulse of ten from one to three seconds. It is a step up at one, and a step down at three.",
      draw: [
        axes(steps),
        text(178, 224, "1", { small: true, at: "end" }),
        text(408, 224, "3", { small: true, at: "start" }),
        pieces(
          steps,
          [
            [0, 0],
            [1, 0],
            [1, 10],
            [3, 10],
            [3, 0],
            [5, 0],
          ],
          { part: "pulse", tone: "action" },
        ),
        pieces(
          steps,
          [
            [3, 10],
            [4.9, 10],
          ],
          { part: "up", dashed: true },
        ),
        text(500, 75, "10 u(t − 1)", { part: "up" }),
        pieces(
          steps,
          [
            [3, 0],
            [3, -10],
            [4.9, -10],
          ],
          { part: "down", dashed: true },
        ),
        text(380, 292, "−10 u(t − 3)", { part: "down", at: "end" }),
      ],
    },
    slopes: {
      label:
        "A triangle. It rises with the slope one until one second, then falls with the slope minus one until two seconds, and stays at zero.",
      draw: [
        axes(slopes),
        pieces(
          slopes,
          [
            [0, 0],
            [1, 1],
          ],
          { part: "first", tone: "action" },
        ),
        pieces(
          slopes,
          [
            [1, 1],
            [2, 0],
          ],
          { part: "second", tone: "action" },
        ),
        pieces(
          slopes,
          [
            [2, 0],
            [3.1, 0],
          ],
          { part: "third", tone: "action" },
        ),
        text(130, 210, "+1", { part: "first", at: "end" }),
        text(350, 210, "−1", { part: "second", at: "start" }),
        text(500, 290, "0", { part: "third" }),
      ],
    },
    train: {
      label:
        "The same triangle again and again. One period of it, of length T, is marked.",
      draw: [
        axes(train),
        pieces(train, tooth(0), { part: "one", tone: "action" }),
        pieces(train, [...tooth(2), ...tooth(4).slice(1)], { part: "rest" }),
        text(155, 105, "F_1", { part: "one", tone: "action" }),
      ],
    },
    ends: {
      label:
        "A signal that starts at four, and goes down to three, where it stays.",
      draw: [
        graph({
          ...ends,
          curves: [
            { f: (t) => 3 + Math.exp(-2 * t), part: "curve", tone: "action" },
          ],
        }),
        text(130, 90, "start: 4", { part: "start", at: "start" }),
        text(600, 210, "end: 3", { part: "end", at: "end" }),
      ],
    },
    never: {
      label: "A sine that goes on forever. It never settles at a value.",
      draw: graph({
        at: [70, 60, 540, 270],
        x: [0, 4],
        y: [-1.3, 1.3],
        xName: "t",
        curves: [{ f: (t) => Math.sin(5 * t), part: "wave", tone: "action" }],
      }),
    },
    write: {
      steps: [
        "$F(s) = \\int_0^\\infty f(t)\\,e^{-st}dt$",
        "$s = \\sigma + j\\omega$. Fourier: $\\sigma = 0$",
        "Steps and ramps, delay: $e^{-as}$",
        "If it repeats: $F_1/(1 - e^{-Ts})$",
        "$f(0^+)$: $sF(s)$ with $s \\to \\infty$",
        "$f(\\infty)$: $sF(s)$ with $s \\to 0$",
      ],
    },
  },
  scenes: [
    {
      id: "why",
      title: "Signals that grow",
      lines: [
        {
          say: "A signal that keeps growing has no Fourier transform, because the area under it never ends.",
          cue: "tame:grow",
        },
        {
          say: "So first multiply it by a factor that dies out faster. Now the area is finite.",
          cue: "tame:tamed,area",
          formula: "e^{-\\sigma t}\\cdot f(t)",
        },
        {
          say: "That gives the Laplace transform. Sigma and j omega together are the new variable, s.",
          cue: "tame:tamed,area",
          formula:
            "\\begin{gathered}F(s) = \\textstyle\\int_{0^-}^{\\infty} f(t)\\,e^{-st}\\,dt \\\\ s = \\sigma + j\\omega\\end{gathered}",
        },
        {
          say: "Where sigma is zero, on this axis, it is the Fourier transform. So Laplace is the wider tool.",
          cue: "plane:axis,all",
        },
        {
          say: "It also starts at time zero, and takes the starting value of the signal along. That is why we solve circuits with it.",
          cue: "plane:all",
          formula: "\\dfrac{df}{dt} \\;\\to\\; sF(s) - f(0^-)",
        },
      ],
      stop: {
        question:
          "The signal is $e^{2t}u(t)$. For which $\\sigma$ is the area under $e^{-\\sigma t}f(t)$ finite?",
        choices: [
          "$\\sigma > 2$",
          "$\\sigma < 2$",
          "Only $\\sigma = 0$",
          "For no $\\sigma$ at all",
        ],
        answer: 0,
        because:
          "The product is $e^{(2 - \\sigma)t}$. It only dies out when $\\sigma$ is bigger than 2. This range is called the region of convergence.",
      },
    },
    {
      id: "pairs",
      title: "Pairs and shifts",
      lines: [
        {
          say: "These six pairs are enough for almost every question. Learn them by heart.",
          cue: "pairs",
        },
        {
          say: "If a signal is multiplied by e to the minus a t, write s plus a in place of every s.",
          cue: "ring",
          formula:
            "e^{-at}\\sin \\omega t \\;\\to\\; \\dfrac{\\omega}{(s + a)^2 + \\omega^2}",
        },
        {
          say: "If a signal starts a seconds later, it gets the factor e to the minus a s.",
          text: "If a signal starts $a$ seconds later, it gets the factor $e^{-as}$.",
          cue: "steps:up",
          formula: "f(t - a)\\,u(t - a) \\;\\to\\; e^{-as}F(s)",
        },
      ],
    },
    {
      id: "wave",
      title: "From a drawing",
      lines: [
        {
          say: "Exams often draw a waveform. Take it apart first. This pulse is a step up at one, and a step down at three.",
          cue: "steps:pulse,up,down",
          formula: "f = 10u(t - 1) - 10u(t - 3)",
        },
        {
          say: "Each step gives one over s, with its delay as a factor.",
          cue: "steps:pulse",
          formula: "F(s) = \\dfrac{10}{s}\\left(e^{-s} - e^{-3s}\\right)",
        },
        {
          say: "With slanted lines, look at the slope. Every change of the slope starts a new ramp.",
          formula: "",
          cue: "slopes:first,second,third",
        },
        {
          say: "From plus one to minus one, the slope changes by minus two. Then it goes back to zero.",
          cue: "slopes:second,third",
          formula: "f = r(t) - 2r(t - 1) + r(t - 2)",
        },
        {
          say: "A ramp gives one over s squared.",
          cue: "slopes:first,second,third",
          formula: "F(s) = \\dfrac{1 - 2e^{-s} + e^{-2s}}{s^2}",
        },
        {
          say: "If the wave repeats, transform one period, and divide it by this.",
          cue: "train:one",
          formula: "F(s) = \\dfrac{F_1(s)}{1 - e^{-Ts}}",
        },
      ],
      stop: {
        question:
          "A signal is zero until $t = 2$ s, and 4 after that. What is its Laplace transform?",
        choices: [
          "$\\dfrac{4}{s + 2}$",
          "$\\dfrac{4e^{2s}}{s}$",
          "$\\dfrac{4e^{-2s}}{s}$",
          "$\\dfrac{4}{s} - 2$",
        ],
        answer: 2,
        because:
          "It is a step of 4, so $4/s$, and it comes 2 s later, so the factor is $e^{-2s}$. $4/(s + 2)$ belongs to $4e^{-2t}$.",
      },
    },
    {
      id: "ends",
      title: "First and last value",
      lines: [
        {
          say: "Two theorems tell you how a signal starts and ends, while you still have only F of s.",
          cue: "ends:start,end,curve",
          formula: "F(s) = \\dfrac{4s + 6}{s(s + 2)}",
        },
        {
          say: "Multiply by s. For the start let s go to infinity, and for the end let it go to zero.",
          cue: "ends:start,end",
          formula:
            "\\begin{gathered}f(0^+) = \\lim_{s \\to \\infty} sF(s) \\\\ f(\\infty) = \\lim_{s \\to 0} sF(s)\\end{gathered}",
        },
        {
          say: "Here that gives four, and six over two, which is three.",
          cue: "ends:start,end,curve",
          formula: "sF(s) = \\dfrac{4s + 6}{s + 2}",
        },
        {
          say: "Be careful with this one. The theorem would say zero, but a sine never settles, so it has no last value.",
          cue: "never",
          formula: "F(s) = \\dfrac{5}{s^2 + 25}",
        },
        {
          say: "So check first: all poles of s F must lie on the left, with a negative real part.",
          text: "So check first: all poles of $sF(s)$ must lie on the left, with a negative real part.",
          cue: "never",
        },
      ],
      stop: {
        question: "$F(s) = \\dfrac{8}{s(s - 4)}$. What is $f(\\infty)$?",
        choices: ["$-2$", "$0$", "$2$", "It does not exist"],
        answer: 3,
        because:
          "$sF(s) = 8/(s - 4)$ has a pole at $+4$. The signal holds $e^{4t}$ and grows without end, so $-2$ is only a trap.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Write the definition, with its limits.",
          cue: "write:1",
        },
        {
          say: "Fourier is the case where sigma is zero. Laplace also takes growing signals and starting values.",
          cue: "write:2",
        },
        {
          say: "For a drawing, write f as steps and ramps first. That line alone earns marks.",
          cue: "write:4",
        },
        {
          say: "The first value checks your starting condition. The last one is the steady state.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const a = rand.of([2, 3, 5]);
    const high = rand.of([4, 6, 10]);
    const c = rand.of([2, 4, 5]);
    const last = rand.of([2, 3, 6]);
    const from = rand.of([1, 2]);
    const to = from + rand.of([2, 3]);
    const early = from === 1 ? "s" : `${from}s`;
    const slope = rand.of([2, 3, 5]);
    const top = rand.of([3, 4, 5]);
    return [
      choice(
        rand,
        `$f(t) = ${high}e^{-${a}t}u(t)$. What is $F(s)$?`,
        [
          `$\\dfrac{${high}}{s + ${a}}$`,
          `$\\dfrac{${high}}{s - ${a}}$`,
          `$\\dfrac{${high}e^{-${a}s}}{s}$`,
          `$\\dfrac{${high}}{s} + ${a}$`,
        ],
        `The factor $e^{-${a}t}$ shifts $s$: put $s + ${a}$ into $${high}/s$. The factor $e^{-${a}s}$ would mean a delay.`,
      ),
      choice(
        rand,
        `A pulse is ${high} high, from $t = ${from}$ s to $t = ${to}$ s. What is its transform?`,
        [
          `$\\dfrac{${high}}{s}\\left(e^{-${early}} - e^{-${to}s}\\right)$`,
          `$\\dfrac{${high}}{s}\\left(e^{-${early}} + e^{-${to}s}\\right)$`,
          `$\\dfrac{${high}}{s}\\left(e^{${early}} - e^{${to}s}\\right)$`,
          `$\\dfrac{${high}}{s^2}\\left(e^{-${early}} - e^{-${to}s}\\right)$`,
        ],
        `It is a step up at ${from} s and a step down at ${to} s. Each one gives $${high}/s$ with its delay.`,
      ),
      number(
        `$F(s) = \\dfrac{${top}s + ${last * c}}{s(s + ${c})}$. How big is $f(\\infty)$?`,
        last,
        "",
        `$sF(s) = (${top}s + ${last * c})/(s + ${c})$. With $s \\to 0$ that is $${last * c}/${c} = ${last}$. The pole at $-${c}$ is on the left, so the value exists.`,
      ),
      number(
        `$F(s) = \\dfrac{${top}s + ${last * c}}{s(s + ${c})}$. How big is $f(0^+)$?`,
        top,
        "",
        `$sF(s) = (${top}s + ${last * c})/(s + ${c})$. With a very big $s$ only the first terms count: $${top}s/s = ${top}$.`,
      ),
      sort(
        rand,
        "Does the signal have a last value?",
        {
          "It has one": [
            "$\\dfrac{5}{s(s + 1)}$",
            "$\\dfrac{3}{(s + 2)(s + 4)}$",
          ],
          "It has none": ["$\\dfrac{s}{s^2 + 9}$", "$\\dfrac{2}{s(s - 1)}$"],
        },
        "Look at the poles of $sF(s)$. On the left the signal settles. On the $j\\omega$ axis it swings forever, and on the right it grows.",
      ),
      order(
        rand,
        "How do you transform a waveform that is drawn with straight lines?",
        [
          "Write down the jumps and the slope of each piece",
          "Write $f(t)$ with delayed steps and ramps",
          "Transform each one: $1/s$ or $1/s^2$",
          "Multiply each one by its delay $e^{-as}$",
          "Add them, and simplify",
        ],
        "A jump is a step, and a change of the slope is a ramp. After that only two pairs are needed.",
      ),
      number(
        `A signal rises from zero with the slope ${slope}. At $t = 2$ s it becomes level. $f(t) = ${slope}r(t) - k\\,r(t - 2)$. How big is $k$?`,
        slope,
        "",
        `The slope has to change from ${slope} to 0. So a ramp with the slope $-${slope}$ starts at 2 s.`,
      ),
    ];
  },
  written: [
    (rand) => {
      const high = rand.of([2, 4, 5, 6]);
      const end = rand.of([3, 4]);
      const frame: Frame = {
        at: [90, 70, 520, 230],
        x: [0, end + 1],
        y: [0, 1.4 * high],
        xName: "t (s)",
        xMarks: [1, end],
        yMarks: [high],
      };
      return {
        ask: "Write the signal below with steps and ramps, and find its Laplace transform.",
        guide: [
          [1, `The slope is ${high} until 1 s, then 0. At ${end} s it drops`],
          [1, `$f(t) = ${high}r(t) - ${high}r(t - 1) - ${high}u(t - ${end})$`],
          [
            1,
            "Pairs with the delay: $r(t - a) \\to e^{-as}/s^2$ and $u(t - a) \\to e^{-as}/s$",
          ],
          [
            1,
            `$F(s) = \\dfrac{${high}(1 - e^{-s})}{s^2} - \\dfrac{${high}e^{-${end}s}}{s}$`,
          ],
        ],
        figure: {
          label: `A signal that rises from zero to ${high} in one second, stays there until ${end} seconds, and then drops to zero.`,
          draw: [
            axes(frame),
            pieces(
              frame,
              [
                [0, 0],
                [1, high],
                [end, high],
                [end, 0],
              ],
              { tone: "action" },
            ),
            line(
              placeIn(frame)(0, high)[0],
              placeIn(frame)(0, high)[1],
              ...placeIn(frame)(1, high),
              { dashed: true, tone: "soft" },
            ),
          ],
        },
      };
    },
    (rand) => {
      const a = rand.of([2, 3]);
      const b = rand.of([4, 5]);
      const k = rand.of([3, 6]);
      const c = a * b;
      return {
        ask: `State the initial value theorem and the final value theorem. A machine part moves with the speed $V(s) = \\dfrac{${k}s^2 + ${2 * c}}{s(s + ${a})(s + ${b})}$. Find its first and its last speed.`,
        guide: [
          [1, "$f(0^+) = \\lim_{s \\to \\infty} sF(s)$"],
          [
            1,
            "$f(\\infty) = \\lim_{s \\to 0} sF(s)$, if all poles of $sF(s)$ are on the left",
          ],
          [
            1,
            `$sV = \\dfrac{${k}s^2 + ${2 * c}}{(s + ${a})(s + ${b})}$, so $v(0^+) = ${k}$`,
          ],
          [
            1,
            `Poles at $-${a}$ and $-${b}$, so $v(\\infty) = \\dfrac{${2 * c}}{${c}} = 2$`,
          ],
        ],
      };
    },
  ],
  past: {
    test: [
      "79294c7f-69a3-4534-a32d-61605bf43928",
      "2a4eeed0-7481-4528-8579-eb4005398277",
    ],
    final: [
      "2d62eeab-c534-4c30-b1f1-3b0be8772a20",
      "a5c1fbcd-6730-4369-8d41-66380ddbc273",
      "823c3a12-acbb-49aa-857a-b4bf5a58da41",
      "566c2eca-66f6-4af4-b151-acb9d696203e",
      "deb1111d-a679-42c8-9e36-b7819c228b83",
      "4200b5c9-7047-4bf0-8a13-4efb1d93bf37",
    ],
  },
};
export default lesson;

import { arrow, graph, line, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { axes, pieces, sticks, type Frame } from "./parts";

/** The first waves of a square wave that is 1 and then -1. */
const waves = (last: number) => (t: number) => {
  let sum = 0;
  for (let n = 1; n <= last; n += 2)
    sum += (4 / (n * Math.PI)) * Math.sin(n * t);
  return sum;
};
const P = Math.PI;
const wide: Frame = {
  at: [40, 50, 590, 290],
  x: [0, 4 * P],
  y: [-1.5, 1.5],
};
const square: [number, number][] = [
  [0, 0],
  [0, 1],
  [P, 1],
  [P, -1],
  [2 * P, -1],
  [2 * P, 1],
  [3 * P, 1],
  [3 * P, -1],
  [4 * P, -1],
  [4 * P, 0],
];

const small = (left: number): Frame => ({
  at: [left, 90, 180, 170],
  x: [-1, 1],
  y: [-1.3, 1.3],
});
const spectrum: Frame = {
  at: [70, 60, 540, 250],
  x: [0, 8],
  y: [0, 5],
  xName: "ω",
  xMarks: [
    [1, "ω_0"],
    [3, "3ω_0"],
    [5, "5ω_0"],
    [7, "7ω_0"],
  ],
};
const twoSided: Frame = {
  at: [50, 60, 580, 250],
  x: [-6, 6],
  y: [0, 3],
  xName: "ω",
  xMarks: [
    [-3, "−3ω_0"],
    [-1, "−ω_0"],
    [1, "ω_0"],
    [3, "3ω_0"],
  ],
};
const jump: Frame = {
  at: [50, 60, 570, 280],
  x: [-0.9, 2.1],
  y: [-1.4, 1.4],
};

const lesson: Lesson = {
  id: "fourier-series",
  course: "EEE 2297",
  title: "Fourier series: what a periodic signal is made of",
  topics: ["Fourier series-properties", "Harmonic representation"],
  asked:
    "In eight of the nine finals, for 2 to 6 marks a part, but in no class test so far. Find the series of a waveform, draw its spectra, or explain the Gibbs phenomenon.",
  recap: "write",
  stages: {
    build: {
      label:
        "A square wave, dashed, and sums of sine waves that come closer to it: first one wave, then three, then eight.",
      draw: [
        axes(wide),
        pieces(wide, square, { dashed: true, tone: "soft", part: "square" }),
        graph({
          ...wide,
          curves: [
            { f: waves(1), part: "one", only: true, tone: "action" },
            { f: waves(5), part: "three", only: true, tone: "action" },
            {
              f: waves(15),
              to: 2 * P,
              part: "many",
              only: true,
              tone: "action",
            },
            {
              f: waves(15),
              from: 2 * P,
              part: "many",
              only: true,
              tone: "action",
            },
          ],
        }),
        text(340, 380, "1 wave", { part: "one", only: true }),
        text(340, 380, "waves 1, 3 and 5", { part: "three", only: true }),
        text(340, 380, "8 waves", { part: "many", only: true }),
      ],
    },
    average: {
      label:
        "A signal that stands 2 high for a quarter of its period. Its average is a dashed line at one half.",
      draw: [
        axes({
          at: [60, 70, 550, 240],
          x: [0, 8],
          y: [0, 2.6],
          xMarks: [
            [1, "T/4"],
            [4, "T"],
          ],
          xName: "t",
        }),
        pieces(
          { at: [60, 70, 550, 240], x: [0, 8], y: [0, 2.6] },
          [
            [0, 2],
            [1, 2],
            [1, 0],
            [4, 0],
            [4, 2],
            [5, 2],
            [5, 0],
            [8, 0],
          ],
          { part: "signal", tone: "action" },
        ),
        pieces(
          { at: [60, 70, 550, 240], x: [0, 8], y: [0, 2.6] },
          [
            [0, 0.5],
            [8, 0.5],
          ],
          { part: "mean", dashed: true },
        ),
        text(260, 235, "a_0", { part: "mean" }),
        text(155, 100, "A", { part: "signal" }),
      ],
    },
    symmetry: {
      label:
        "Three small signals. The even one is a mirror image around the axis. The odd one is turned around. The third repeats itself upside down after half a period.",
      draw: [
        axes(small(20)),
        pieces(
          small(20),
          [
            [-1, 0],
            [-0.5, 0],
            [-0.5, 1],
            [0.5, 1],
            [0.5, 0],
            [1, 0],
          ],
          { part: "even", tone: "action" },
        ),
        text(110, 300, "even", { part: "even" }),
        text(110, 345, "b_n = 0", { part: "even", tone: "action" }),
        axes(small(245)),
        pieces(
          small(245),
          [
            [-1, 0],
            [-0.05, -1],
            [-0.05, 1],
            [1, 0],
          ],
          { part: "odd", tone: "action" },
        ),
        text(340, 300, "odd", { part: "odd" }),
        text(340, 345, "a_n = 0", { part: "odd", tone: "action" }),
        axes({ ...small(470), x: [0, 2] }),
        pieces(
          { ...small(470), x: [0, 2] },
          [
            [0, 0],
            [0.5, 1],
            [1, 0],
            [1.5, -1],
            [2, 0],
          ],
          { part: "half", tone: "action" },
        ),
        text(560, 300, "half wave", { part: "half" }),
        text(560, 345, "n odd only", { part: "half", tone: "action" }),
      ],
    },
    triangle: {
      label:
        "A right triangle with the sides a n and b n. Its long side is the amplitude A n, and the angle is the phase.",
      draw: [
        arrow(150, 100, 480, 100, { part: "sides" }),
        text(320, 62, "a_n", { part: "sides" }),
        arrow(480, 100, 480, 300, { part: "sides" }),
        text(500, 205, "b_n", { part: "sides", at: "start" }),
        arrow(150, 100, 474, 296, { part: "long", tone: "action" }),
        text(275, 240, "A_n", { part: "long", tone: "action" }),
        text(255, 128, "φ_n", { part: "long" }),
      ],
    },
    spectrum: {
      label:
        "Lines over the frequency at omega zero, three, five and seven times omega zero. Each is shorter than the one before.",
      draw: [
        axes(spectrum),
        sticks(
          spectrum,
          [1, 3, 5, 7].map((n): [number, number] => [n, 4.5 / n]),
          { part: "lines", tone: "action" },
        ),
        text(90, 45, "A_n", { at: "start" }),
        text(400, 110, "nothing between", { part: "gaps" }),
      ],
    },
    sides: {
      label:
        "The same lines for the exponential form. They stand on both sides of zero, and each is half as high.",
      draw: [
        axes(twoSided),
        sticks(
          twoSided,
          [-5, -3, -1, 1, 3, 5].map((n): [number, number] => [
            n,
            2.25 / Math.abs(n),
          ]),
          { tone: "action" },
        ),
        text(360, 45, "|c_n|", { at: "start" }),
      ],
    },
    common: {
      head: ["From $-A$ to $A$", "Size of wave $n$", "Which $n$"],
      rows: [
        ["square", "$4A/n\\pi$", "odd"],
        ["sawtooth", "$2A/n\\pi$", "all"],
        ["triangle", "$8A/n^2\\pi^2$", "odd"],
      ],
    },
    rules: {
      points: [
        "A finite number of jumps in one period",
        "A finite number of tops and bottoms",
        "$\\int_T |f(t)|\\,dt$ is finite",
      ],
    },
    gibbs: {
      label:
        "A jump from minus one to one, and the sum of fifteen waves. Beside the jump the sum goes too high before it settles.",
      draw: [
        axes(jump),
        pieces(
          jump,
          [
            [-0.9, -1],
            [0, -1],
            [0, 1],
            [2.1, 1],
          ],
          { dashed: true, tone: "soft" },
        ),
        graph({
          ...jump,
          curves: [{ f: waves(29), tone: "action", part: "sum" }],
        }),
        arrow(355, 45, 255, 76, { part: "peak" }),
        text(490, 40, "9% of the jump", { part: "peak" }),
      ],
    },
    write: {
      steps: [
        "$\\omega_0 = 2\\pi/T$. Sketch it, and use the symmetry",
        "$a_0 = \\frac1T\\int_T f\\,dt$, the average",
        "$a_n = \\frac2T\\int_T f\\cos n\\omega_0t\\,dt$, $b_n$ with $\\sin$",
        "$\\cos n\\pi = (-1)^n$, $\\;\\sin n\\pi = 0$",
        "$A_n = \\sqrt{a_n^2 + b_n^2}$, $\\;\\phi_n = -\\tan^{-1}\\frac{b_n}{a_n}$",
      ],
    },
  },
  scenes: [
    {
      id: "build",
      title: "Built from waves",
      lines: [
        {
          say: "This signal repeats, and it has sharp corners. Still you can build it from smooth waves.",
          cue: "build:square",
        },
        {
          say: "Start with one sine of the same period. It is close already, but too round.",
          cue: "build:square,one",
        },
        {
          say: "Add a smaller one, three times as fast, and one five times as fast. The corners start to come.",
          cue: "build:square,three",
        },
        {
          say: "The slowest wave is called the fundamental. The others are its harmonics. They run at whole multiples of its frequency.",
          cue: "build:square,many",
          formula: "\\omega_0 = \\dfrac{2\\pi}{T}",
        },
        {
          say: "The Fourier series is the recipe. It says how much of every wave is in the signal.",
          cue: "build:square,many",
          formula:
            "\\begin{gathered}f(t) = a_0 + \\textstyle\\sum a_n\\cos n\\omega_0t\\\\ + \\textstyle\\sum b_n\\sin n\\omega_0t\\end{gathered}",
        },
      ],
    },
    {
      id: "amounts",
      title: "Find the amounts",
      lines: [
        {
          say: "The first number is the average of the signal: the area of one period over its length.",
          cue: "average:mean,signal",
          formula: "a_0 = \\dfrac{1}{T}\\displaystyle\\int_T f(t)\\,dt",
        },
        {
          say: "To find the amount of one wave, multiply the signal by that wave, and integrate. All the other waves cancel.",
          cue: "average:signal",
          formula:
            "a_n = \\dfrac{2}{T}\\displaystyle\\int_T f(t)\\cos n\\omega_0t\\,dt",
        },
        {
          say: "Look at the symmetry first, because it saves work. An even signal has only cosines, and an odd one only sines.",
          cue: "symmetry:even,odd",
        },
        {
          say: "If the second half is the first half upside down, only the odd harmonics are there.",
          cue: "symmetry:half",
          formula: "f(t + T/2) = -f(t)",
        },
        {
          say: "Our square wave is odd, and has this half wave symmetry too. So one integral is enough.",
          cue: "build:square,many",
          formula: "b_n = \\dfrac{4A}{n\\pi}, \\quad n = 1, 3, 5, \\dots",
        },
        {
          say: "Compare your result with these three. With a jump the waves shrink with n. With corners only, they shrink with n squared.",
          text: "Compare your result with these three. With a jump the waves shrink with $n$. With corners only, they shrink with $n^2$.",
          cue: "common:3",
          formula: "",
        },
      ],
      stop: {
        question:
          "An odd signal is lifted by 3 V. What does its series contain?",
        choices: [
          "Only sines",
          "Cosines and sines",
          "Only cosines",
          "$a_0 = 3$ and sines",
        ],
        answer: 3,
        because:
          "Lifting changes only the average. Without the 3 V it is odd, so all $a_n$ are zero.",
      },
    },
    {
      id: "spectrum",
      title: "Draw the spectrum",
      lines: [
        {
          say: "A cosine and a sine of the same frequency make one wave. So put them together: one amplitude, one phase.",
          cue: "triangle:sides,long",
          formula:
            "\\begin{gathered}a_n\\cos n\\omega_0t + b_n\\sin n\\omega_0t\\\\ = A_n\\cos(n\\omega_0t + \\phi_n)\\end{gathered}",
        },
        {
          say: "Draw each amplitude as a line at its frequency. That is the amplitude spectrum. With the angles you get the phase spectrum.",
          cue: "spectrum:lines",
          formula: "A_n = \\sqrt{a_n^2 + b_n^2}",
        },
        {
          say: "A periodic signal has lines at the multiples of its fundamental, and nothing between them.",
          cue: "spectrum:lines,gaps",
        },
        {
          say: "The exponential form says the same with one single integral. That is why it is used most.",
          cue: "spectrum:lines",
          formula:
            "\\begin{gathered}f(t) = \\textstyle\\sum c_n\\,e^{jn\\omega_0t}\\\\ c_n = \\tfrac1T\\textstyle\\int_T f(t)\\,e^{-jn\\omega_0t}dt\\end{gathered}",
        },
        {
          say: "Each c n is half of a n minus j b n. So a line is only half as high, but there is one on both sides of zero.",
          text: "Each $c_n$ is half of $a_n - jb_n$. So a line is only half as high, but there is one on both sides of zero.",
          cue: "sides",
          formula: "c_n = \\tfrac12(a_n - jb_n) \\qquad c_0 = a_0",
        },
      ],
      stop: {
        question: "A harmonic has $a_n = 3$ and $b_n = 4$. How big is $A_n$?",
        choices: ["7", "5", "3.5", "1"],
        answer: 1,
        because:
          "The two waves are a quarter period apart, so they add like the sides of a right triangle: $\\sqrt{9 + 16} = 5$.",
      },
    },
    {
      id: "limits",
      title: "Does it always work?",
      lines: [
        {
          say: "Three conditions make sure that the series works. They are named after Dirichlet. Real signals always meet them.",
          cue: "rules",
        },
        {
          say: "But look at a jump. Beside it the sum is too high, by about nine percent of the jump. More waves make this peak thinner, but not lower.",
          cue: "gibbs:sum,peak",
        },
        {
          say: "This is the Gibbs phenomenon. It appears because we cut the series off at some wave.",
          cue: "gibbs:sum",
        },
        {
          say: "To make it smaller, let the last waves fade out step by step. Cutting them off at once is what makes the peak.",
          cue: "gibbs:peak",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Read the period, sketch the signal, and say which symmetry it has. That can save you two integrals.",
          cue: "write:1",
        },
        {
          say: "Then the average, and then the integrals. Split them where the signal changes.",
          cue: "write:3",
        },
        {
          say: "Clean up with these two values. Cosine n pi is plus or minus one, and sine n pi is zero.",
          cue: "write:4",
        },
        {
          say: "Write the series with its first three or four terms, and not only with the sum sign.",
          cue: "write:4",
        },
        {
          say: "For the spectra, make a small table of amplitude and phase, and draw one line for each harmonic.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const high = rand.of([4, 6, 10]);
    const part = rand.of([2, 4, 5]);
    const n = rand.of([3, 5]);
    const top = rand.of([5, 10]);
    const [a, b, both] = rand.of([
      [6, 8, 10],
      [5, 12, 13],
      [8, 6, 10],
    ]);
    const period = rand.of([2, 4, 5]);
    return [
      number(
        `A pulse is ${high} V high for 1/${part} of each period, and 0 for the rest. How big is $a_0$?`,
        high / part,
        "V",
        `$a_0$ is the average: $${high} \\times 1/${part} = ${high / part}$ V.`,
      ),
      number(
        `A signal has the period $T$ = ${period} ms. What is the frequency of its third harmonic, in Hz?`,
        3000 / period,
        "Hz",
        `The fundamental has $1/T = ${1000 / period}$ Hz. The third harmonic is three times as fast: ${3000 / period} Hz.`,
      ),
      sort(
        rand,
        "Which terms does the series have, besides the average?",
        {
          "Only cosines": [
            "$f(-t) = f(t)$",
            "A triangle with its top at $t = 0$",
          ],
          "Only sines": [
            "$f(-t) = -f(t)$",
            "A sawtooth through the origin, from $-1$ to $1$",
          ],
        },
        "Even signals are built from even waves, which are cosines. Odd signals are built from sines.",
      ),
      number(
        `A square wave jumps between ${top} V and $-${top}$ V, and is odd. How big is $b_${n}$? Give two decimals.`,
        (4 * top) / (n * Math.PI),
        "V",
        `$b_n = 4A/n\\pi = 4 \\times ${top}/(${n}\\pi) = ${((4 * top) / (n * Math.PI)).toFixed(2)}$ V.`,
      ),
      number(
        `A harmonic is $${a}\\cos n\\omega_0t + ${b}\\sin n\\omega_0t$. Write it as $A_n\\cos(n\\omega_0t + \\phi_n)$. How many degrees is $\\phi_n$? Give the sign too.`,
        (-Math.atan2(b, a) * 180) / Math.PI,
        "°",
        `$\\phi_n = -\\tan^{-1}\\frac{${b}}{${a}} = ${((-Math.atan2(b, a) * 180) / Math.PI).toFixed(1)}°$. It is negative, because a sine comes later than a cosine. The amplitude is $A_n = \\sqrt{${a}^2 + ${b}^2} = ${both}$.`,
      ),
      choice(
        rand,
        "You add more and more waves to build a square wave. What happens to the peak beside the jump?",
        [
          "It gets thinner, but stays at about 9% of the jump",
          "It gets lower, until it is gone",
          "It gets higher with each wave",
          "It moves away from the jump",
        ],
        "This is the Gibbs phenomenon. Only when the last waves fade out does the peak get lower.",
      ),
      order(
        rand,
        "You have to draw the spectra of a waveform. Put the steps in order.",
        [
          "Read $T$ and find $\\omega_0$",
          "Find $a_0$, $a_n$ and $b_n$",
          "Work out $A_n$ and $\\phi_n$",
          "Draw a line for each harmonic",
        ],
        "The spectra show $A_n$ and $\\phi_n$ over $n\\omega_0$, so these come last before the drawing.",
      ),
    ];
  },
  written: [
    (rand) => {
      const high = rand.of([2, 5, 10]);
      const frame: Frame = {
        at: [70, 60, 540, 250],
        x: [0, 4],
        y: [0, 1.35 * high],
        xName: "t (s)",
        xMarks: [1, 2, 3],
        yMarks: [high],
      };
      return {
        ask: "Find the trigonometric Fourier series of the waveform. Draw the first lines of its amplitude spectrum.",
        guide: [
          [1, "$T = 2$ s, so $\\omega_0 = \\pi$ rad/s"],
          [1, `$a_0 = ${high} \\times 1/2 = ${high / 2}$`],
          [
            1,
            `$a_n = \\int_0^1 ${high}\\cos n\\pi t\\,dt = \\frac{${high}}{n\\pi}\\sin n\\pi = 0$`,
          ],
          [
            1,
            `$b_n = \\int_0^1 ${high}\\sin n\\pi t\\,dt = \\frac{${high}}{n\\pi}(1 - \\cos n\\pi)$: $\\frac{${2 * high}}{n\\pi}$ for odd $n$, 0 for even $n$`,
          ],
          [
            1,
            `$f = ${high / 2} + \\frac{${2 * high}}{\\pi}(\\sin \\pi t + \\frac13\\sin 3\\pi t + \\frac15\\sin 5\\pi t + \\dots)$`,
          ],
          [
            1,
            `Lines: ${high / 2} at 0, ${((2 * high) / Math.PI).toFixed(2)} at $\\pi$, ${((2 * high) / (3 * Math.PI)).toFixed(2)} at $3\\pi$, ${((2 * high) / (5 * Math.PI)).toFixed(2)} at $5\\pi$`,
          ],
        ],
        figure: {
          label: `A pulse train: ${high} high from 0 to 1 second, zero from 1 to 2 seconds, and so on.`,
          draw: [
            axes(frame),
            pieces(
              frame,
              [
                [0, high],
                [1, high],
                [1, 0],
                [2, 0],
                [2, high],
                [3, high],
                [3, 0],
                [4, 0],
              ],
              { tone: "action" },
            ),
            line(70, 310, 70, 90, { tone: "action" }),
          ],
        },
      };
    },
    () => ({
      ask: "Which conditions must a periodic signal meet to have a Fourier series? What is the Gibbs phenomenon, and how can it be made smaller?",
      guide: [
        [
          2,
          "Dirichlet: in one period a finite number of jumps, a finite number of maxima and minima, and $\\int_T |f|\\,dt < \\infty$",
        ],
        [
          1,
          "Gibbs: beside a jump the sum of the first $N$ waves goes about 9% of the jump too high, for every $N$",
        ],
        [
          1,
          "It comes from cutting the series off. Let the high harmonics fade out with weights, or smooth the jump",
        ],
      ],
    }),
  ],
  past: {
    test: [],
    final: [
      "ae95b4e1-d8c7-4efe-84b7-dafe6ea6c628",
      "2941b6f5-bbd1-440d-a6d3-33c6fae45748",
      "00a54460-a5e8-40aa-9062-9980898a6a62",
      "5690f315-e0c8-4020-a893-8285383df3f1",
      "2a066ac9-fb3c-41ae-88e1-c74301f4fd1c",
      "7d530912-7387-4354-92b4-3adb07d76cb7",
    ],
  },
};
export default lesson;

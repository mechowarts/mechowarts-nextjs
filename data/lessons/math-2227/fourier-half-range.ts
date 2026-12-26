import { dot, graph, placeIn, text, type Graph } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { tidy } from "./parts";

const PI = Math.PI;
/** Brings x into the period from -pi to pi. */
const wrap = (x: number) => x - 2 * PI * Math.round(x / (2 * PI));
const squareWave = (x: number) => Math.sign(Math.sin(x));
const sines = (count: number) => (x: number) => {
  let sum = 0;
  for (let k = 0; k < count; k++)
    sum += Math.sin((2 * k + 1) * x) / (2 * k + 1);
  return (4 / PI) * sum;
};

const wave: Graph = {
  at: [30, 70, 610, 290],
  x: [-1.25 * PI, 2.35 * PI],
  y: [-1.5, 1.5],
};
const onWave = placeIn(wave);
const jumps: Graph = {
  at: [30, 55, 610, 330],
  x: [-2 * PI, 2 * PI],
  y: [-PI, PI],
  xMarks: [
    [-PI, "−π"],
    [PI, "π"],
  ],
};
const onJumps = placeIn(jumps);

const lesson: Lesson = {
  id: "fourier-half-range",
  course: "Math 2227",
  title: "Fourier series and half range series",
  topics: [
    "Fourier series (both real and complex forms)",
    "Periodic functions",
  ],
  asked:
    "In the finals of 2019 to 2022, for 6 to 13 marks, and in the class tests of 2019 and 2021 for 10. You find the series of a given function, often from half of its range.",
  recap: "write",
  stages: {
    waves: {
      label:
        "A square wave between minus one and one. One sine is a rough copy of it. Three sines come much closer.",
      draw: [
        graph({
          ...wave,
          curves: [
            { f: squareWave, part: "f", from: -PI + 0.01, to: -0.01 },
            { f: squareWave, part: "f", from: 0.01, to: PI - 0.01 },
            { f: squareWave, part: "f", from: PI + 0.01, to: 2 * PI - 0.01 },
            ...[1, 3].map((count) => ({
              f: sines(count),
              part: count === 1 ? "one" : "three",
              from: -1.15 * PI,
              to: 2.15 * PI,
              only: true,
              tone: "action" as const,
            })),
          ],
        }),
        [-PI, 0, PI, 2 * PI].map((x) =>
          dot(...onWave(x, 0), { part: "middle", tone: "action", only: true }),
        ),
        // Beside the crossings, where no wave passes.
        text(onWave(-PI, 0)[0] - 24, 237, "−π"),
        text(onWave(PI, 0)[0] - 18, 237, "π"),
        text(onWave(2 * PI, 0)[0] + 26, 237, "2π"),
        text(onWave(0, 0)[0], 30, "f(x)", { part: "f" }),
      ],
    },
    numbers: {
      steps: [
        "$a_n = \\dfrac1\\pi\\displaystyle\\int_{-\\pi}^{\\pi} f(x)\\cos nx\\,dx$",
        "$b_n = \\dfrac1\\pi\\displaystyle\\int_{-\\pi}^{\\pi} f(x)\\sin nx\\,dx$",
        "$\\dfrac{a_0}{2}$ is the mean value of $f$",
        "$c_n = \\dfrac{a_n - ib_n}{2}$ goes with $e^{inx}$",
      ],
    },
    shapes: {
      label:
        "Two curves. The even one is its own mirror image at the y axis. The odd one goes over into itself when you turn it by half a turn around zero.",
      draw: [
        graph({
          at: [20, 90, 270, 250],
          x: [-1, 1],
          y: [-1, 1],
          curves: [
            { f: (x) => 1.7 * x * x - 0.75, part: "even", tone: "action" },
          ],
        }),
        text(155, 385, "even: cosines", { part: "even", tone: "action" }),
        graph({
          at: [375, 90, 270, 250],
          x: [-1, 1],
          y: [-1, 1],
          curves: [
            {
              f: (x) => 1.9 * x * x * x - 0.95 * x,
              part: "odd",
              tone: "action",
            },
          ],
        }),
        text(510, 385, "odd: sines", { part: "odd", tone: "action" }),
      ],
    },
    piece: {
      label:
        "The line y equals x from zero to pi. Turned around zero and repeated, it becomes a saw. Mirrored and repeated, it becomes a chain of triangles.",
      draw: [
        graph({
          ...jumps,
          curves: [
            ...[-1, 0, 1].map((k) => ({
              f: wrap,
              from: Math.max(-2 * PI, (2 * k - 1) * PI + 0.02),
              to: Math.min(2 * PI, (2 * k + 1) * PI - 0.02),
              part: "odd",
              only: true,
              tone: "action" as const,
            })),
            {
              f: (x) => Math.abs(wrap(x)),
              part: "even",
              only: true,
              tone: "action" as const,
            },
            { f: (x) => x, from: 0, to: PI },
          ],
        }),
        dot(...onJumps(0, 0)),
        dot(...onJumps(PI, PI)),
        text(372, 125, "f"),
      ],
    },
    sine: {
      steps: [
        "$b_n = \\dfrac2\\pi\\displaystyle\\int_0^{\\pi} x\\sin nx\\,dx$",
        "$= \\dfrac2\\pi\\left[-\\dfrac{x\\cos nx}{n} + \\dfrac{\\sin nx}{n^2}\\right]_0^{\\pi}$",
        "$\\cos n\\pi = (-1)^n$ and $\\sin n\\pi = 0$",
        "$b_n = \\dfrac{2(-1)^{n+1}}{n}$",
      ],
    },
    cosine: {
      steps: [
        "$a_0 = \\dfrac2\\pi\\displaystyle\\int_0^{\\pi} x\\,dx = \\pi$",
        "$a_n = \\dfrac{2}{\\pi n^2}\\left[(-1)^n - 1\\right]$",
        "Even $n$: 0. Odd $n$: $-\\dfrac{4}{\\pi n^2}$",
        "${x = \\dfrac{\\pi}{2} - \\dfrac4\\pi\\cos x}$ ${- \\dfrac{4}{9\\pi}\\cos 3x - \\ldots}$",
      ],
    },
    write: {
      steps: [
        "Sketch $f$ over two or three periods",
        "Even: only $a_n$. Odd: only $b_n$",
        "Half range: $\\dfrac2\\pi\\displaystyle\\int_0^{\\pi} f(x)\\sin nx\\,dx$",
        "By parts, with ${\\cos n\\pi = (-1)^n}$",
        "Even $n$, odd $n$, three terms",
        "Other range: $n\\pi x/l$, with $2/l$ from 0 to $l$, or $1/l$ from $-l$ to $l$",
      ],
    },
  },
  scenes: [
    {
      id: "waves",
      title: "A wave made of waves",
      lines: [
        {
          say: "A periodic function repeats itself. This one does it after every two pi, so two pi is its period.",
          text: "A periodic function repeats itself. This one does it after every $2\\pi$, so $2\\pi$ is its period.",
          cue: "waves:f",
          formula: "f(x + 2\\pi) = f(x)",
        },
        {
          say: "Fourier builds it from sines and cosines that fit into the same period. One sine is a rough start.",
          cue: "waves:f,one",
          formula: "\\dfrac4\\pi\\sin x",
        },
        {
          say: "With three of them, you can already see the square wave. More of them come closer and closer.",
          cue: "waves:f,three",
          formula:
            "\\dfrac4\\pi\\left(\\sin x + \\dfrac{\\sin 3x}{3} + \\dfrac{\\sin 5x}{5}\\right)",
        },
        {
          say: "At a jump, the series goes through the middle of the two values.",
          cue: "waves:f,three,middle",
        },
      ],
    },
    {
      id: "numbers",
      title: "How much of each wave",
      lines: [
        {
          say: "How much cosine n x is in f? Multiply f by it, and integrate over a period. All the other waves vanish, so only its own number stays.",
          text: "How much $\\cos nx$ is in $f$? Multiply $f$ by it, and integrate over a period. All the other waves vanish, so only its own number stays.",
          cue: "numbers:1",
          formula: "\\dfrac{a_0}{2} + \\sum (a_n\\cos nx + b_n\\sin nx)",
        },
        {
          say: "Do the same with sine for b n. Any full period will do, also zero to two pi. And half of a nought is the mean value of f.",
          text: "Do the same with sine for $b_n$. Any full period will do, also 0 to $2\\pi$. And $a_0/2$ is the mean value of $f$.",
          cue: "numbers:3",
        },
        {
          say: "The complex form puts a sine and a cosine together, into one power of e.",
          text: "The complex form puts a sine and a cosine together, into one power of $e$.",
          cue: "numbers:4",
          formula: "f(x) = \\sum_{-\\infty}^{\\infty} c_n e^{inx}",
        },
      ],
    },
    {
      id: "shapes",
      title: "Look before you integrate",
      lines: [
        {
          say: "First look at the shape. An even function is its own mirror image, like a cosine. So it has no sines.",
          cue: "shapes:even",
          formula: "f(-x) = f(x) \\;\\Rightarrow\\; b_n = 0",
        },
        {
          say: "An odd function looks the same after half a turn around zero, like a sine. So it has only sines.",
          cue: "shapes:odd",
          formula: "f(-x) = -f(x) \\;\\Rightarrow\\; a_n = 0",
        },
      ],
      stop: {
        question:
          "You expand $f(x) = x^3$ for $-\\pi < x < \\pi$. What do you have to calculate?",
        choices: [
          "$a_0$, $a_n$ and $b_n$",
          "Only $a_0$ and $a_n$",
          "Only $b_n$",
          "Only $a_n$",
        ],
        answer: 2,
        because:
          "$(-x)^3 = -x^3$, so $f$ is odd. Its mean value is zero, and it has no cosines. Write this reason down, and skip two integrals.",
      },
    },
    {
      id: "half",
      title: "Half of the range",
      lines: [
        {
          say: "Often f is given only from zero to pi. Then you may choose how it goes on to the left.",
          text: "Often $f$ is given only from 0 to $\\pi$. Then you may choose how it goes on to the left.",
          cue: "piece",
          formula: "f(x) = x, \\quad 0 < x < \\pi",
        },
        {
          say: "Turn it around zero, and the whole is odd. Then you get a series with only sines.",
          cue: "piece:odd",
        },
        {
          say: "Or mirror it, and the whole is even. Then you get only cosines. From zero to pi, both are right.",
          text: "Or mirror it, and the whole is even. Then you get only cosines. From 0 to $\\pi$, both are right.",
          cue: "piece:even",
        },
        {
          say: "In both cases, integrate from zero to pi, and double it. Here is the sine series, step by step.",
          text: "In both cases, integrate from 0 to $\\pi$, and double it. Here is the sine series, step by step.",
          cue: "sine:2",
        },
        {
          say: "The end values do the work. Cosine n pi is plus or minus one, and sine n pi is zero.",
          text: "The end values do the work. $\\cos n\\pi$ is plus or minus 1, and $\\sin n\\pi$ is 0.",
          cue: "sine:4",
        },
        {
          say: "For the cosine series do the same with a nought and a n. Here every even n gives zero.",
          text: "For the cosine series do the same with $a_0$ and $a_n$. Here every even $n$ gives zero.",
          cue: "cosine:4",
        },
        {
          say: "If the range ends at l, stretch the waves so that they fit.",
          text: "If the range ends at $l$, stretch the waves so that they fit.",
          cue: "piece:odd",
          formula: "b_n = \\dfrac2l\\int_0^l f(x)\\sin\\dfrac{n\\pi x}{l}\\,dx",
        },
      ],
      stop: {
        question:
          "$f$ is given for $0 < x < \\pi$. You want a series with only cosines. What do you do?",
        choices: [
          "Continue $f$ as an odd function",
          "Continue $f$ as an even function",
          "Set $f = 0$ on the left",
          "It only works if $f$ is even already",
        ],
        answer: 1,
        because:
          "Cosines are even, so the whole function has to be even. $f$ itself may have any shape. What you add on the left is your choice.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Sketch the function first, with its repeats.",
          cue: "write:1",
        },
        {
          say: "Say if it is even or odd, and which numbers are zero.",
          cue: "write:2",
        },
        {
          say: "For a half range, take two over pi, and integrate from zero to pi.",
          text: "For a half range, take $2/\\pi$, and integrate from 0 to $\\pi$.",
          cue: "write:3",
        },
        {
          say: "Then integrate by parts, and split even and odd n.",
          text: "Then integrate by parts, and split even and odd $n$.",
          cue: "write:5",
        },
        {
          say: "With another range, change only these two things.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const c = rand.of([2, 3, 5]);
    const n = rand.of([1, 3, 5]);
    const m = rand.of([2, 3, 4, 5]);
    const [low, high] = rand.of([
      [0, 6],
      [-1, 5],
      [2, 8],
      [-3, 1],
    ]);
    const saw = (2 * (-1) ** (m + 1)) / m;
    return [
      sort(
        rand,
        "Is the function even, odd or neither?",
        {
          Even: ["$x^2 + 1$", "$|x|$", "$x\\sin x$"],
          Odd: ["$x^3$", "$x\\cos x$"],
          Neither: ["$e^x$", "$x + 2$"],
        },
        "Put in $-x$. Odd times odd is even, so $x\\sin x$ is even. $x + 2$ becomes $-x + 2$, which is neither $f$ nor $-f$.",
      ),
      number(
        `$f(x) = ${c}$ for $0 < x < \\pi$. How big is $b_${n}$ in its half range sine series? Give a decimal number.`,
        (4 * c) / (n * PI),
        "",
        `$b_n = \\dfrac2\\pi \\cdot ${c} \\cdot \\dfrac{1 - \\cos n\\pi}{n}$. For $n = ${n}$ this is $\\dfrac{${4 * c}}{${n === 1 ? "" : n}\\pi} = ${tidy((4 * c) / (n * PI), 3)}$.`,
      ),
      number(
        `The half range sine series of $f(x) = x$ on $0 < x < \\pi$ has $b_n = \\dfrac{2(-1)^{n+1}}{n}$. What is $b_${m}$?`,
        saw,
        "",
        `$(-1)^{${m + 1}} = ${m % 2 ? 1 : -1}$, so $b_${m} = ${tidy(saw, 3)}$. The signs change from term to term.`,
      ),
      number(
        `At $x = 0$ the function jumps from ${low} to ${high}. What does its Fourier series give at $x = 0$?`,
        (low + high) / 2,
        "",
        `The series goes through the middle: $\\dfrac{${low} + ${high}}{2} = ${(low + high) / 2}$.`,
      ),
      choice(
        rand,
        "The complex series has $c_n = \\dfrac{1}{2\\pi}\\displaystyle\\int_{-\\pi}^{\\pi} f(x)e^{-inx}\\,dx$. How is $c_n$ made from $a_n$ and $b_n$, for $n > 0$?",
        [
          "$\\dfrac{a_n - ib_n}{2}$",
          "$a_n + ib_n$",
          "$\\dfrac{a_n + b_n}{2}$",
          "$\\dfrac{a_n + ib_n}{2}$",
        ],
        "$e^{-inx} = \\cos nx - i\\sin nx$ gives the minus. The half comes from $\\dfrac{1}{2\\pi}$ in place of $\\dfrac1\\pi$.",
      ),
      order(
        rand,
        "Find a Fourier series. What comes first?",
        [
          "Sketch $f$ and its repeats",
          "Decide if it is even or odd",
          "Integrate for the numbers that are left",
          "Put in $\\cos n\\pi = (-1)^n$",
          "Write the first three terms",
        ],
        "The sketch shows even or odd at once. That can save you two of three integrals.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "Find the half range sine series of $f(x) = x(\\pi - x)$ for $0 < x < \\pi$.",
      guide: [
        [
          1,
          "Continue $f$ as an odd function, so $a_n = 0$ and $b_n = \\dfrac2\\pi\\displaystyle\\int_0^{\\pi} x(\\pi - x)\\sin nx\\,dx$",
        ],
        [
          1,
          "By parts: $\\left[-x(\\pi - x)\\dfrac{\\cos nx}{n}\\right]_0^{\\pi} = 0$, so $\\dfrac1n\\displaystyle\\int_0^{\\pi} (\\pi - 2x)\\cos nx\\,dx$ is left",
        ],
        [
          2,
          "By parts again: $\\dfrac{2}{n^2}\\displaystyle\\int_0^{\\pi} \\sin nx\\,dx = \\dfrac{2(1 - \\cos n\\pi)}{n^3}$",
        ],
        [
          1,
          "$b_n = \\dfrac{4[1 - (-1)^n]}{\\pi n^3}$: 0 for even $n$, and $\\dfrac{8}{\\pi n^3}$ for odd $n$",
        ],
        [
          1,
          "$f = \\dfrac8\\pi\\left(\\sin x + \\dfrac{\\sin 3x}{27} + \\dfrac{\\sin 5x}{125} + \\ldots\\right)$",
        ],
      ],
    }),
    (rand) => {
      const [a, b] = rand.of([
        [-1, 2],
        [1, 3],
        [-2, 4],
      ]);
      const d = b - a;
      const mean = (a + b) / 2;
      return {
        ask: `Define a periodic function. Find the Fourier series of $f(x) = \\begin{cases} ${a}, & -\\pi < x < 0 \\\\ ${b}, & 0 < x < \\pi \\end{cases}$ with $f(x + 2\\pi) = f(x)$. What does the series give at $x = 0$?`,
        guide: [
          [
            1,
            "$f(x + T) = f(x)$ for every $x$. The smallest positive $T$ is the period",
          ],
          [
            1,
            `$a_0 = \\dfrac1\\pi(${a}\\pi + ${b}\\pi) = ${a + b}$, so the mean is $${mean}$`,
          ],
          [1, "$a_n = 0$, because $\\sin nx$ is zero at $-\\pi$, 0 and $\\pi$"],
          [
            2,
            `$b_n = \\dfrac{${d}(1 - \\cos n\\pi)}{n\\pi}$: 0 for even $n$, and $\\dfrac{${2 * d}}{n\\pi}$ for odd $n$`,
          ],
          [
            1,
            `$f = ${mean} + \\dfrac{${2 * d}}{\\pi}\\left(\\sin x + \\dfrac{\\sin 3x}{3} + \\dfrac{\\sin 5x}{5} + \\ldots\\right)$`,
          ],
          [
            1,
            `At $x = 0$ all sines are zero: $${mean}$, the middle of the jump`,
          ],
        ],
      };
    },
  ],
  past: {
    test: [
      "624d7bf5-4b89-4c60-8d89-7c8b6fc2b8d8",
      "5c70e46e-eccf-4d11-9803-0cb5b279de14",
      "0f2f96fa-853e-4440-9ae2-1c40bd5263d1",
    ],
    final: [
      "a7c158c6-4cd8-4174-b284-93e4d61e22c4",
      "f8d7f618-138d-4726-ae43-b97dbb13f900",
      "52bacf08-ec28-46ce-b5d9-a82720d078c9",
      "eb46d845-48dc-4804-a5fc-cf8aae981ac4",
      "6ef47a9e-c206-4aa4-aea5-6cecb19a6789",
      "30450bae-8ad4-4de4-91fd-5b8ff8f9a9cf",
    ],
  },
};
export default lesson;

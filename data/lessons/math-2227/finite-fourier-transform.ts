import { box, graph, placeIn, text, type Graph } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { tidy } from "./parts";

const PI = Math.PI;
/** The warmth of a rod that starts at 1 and has two cold ends. */
const warmth = (t: number) => (x: number) => {
  let sum = 0;
  for (let n = 1; n < 80; n += 2)
    sum += (Math.exp(-n * n * t) * Math.sin(n * x)) / n;
  return (4 / PI) * sum;
};
const profile: Graph = { at: [70, 40, 540, 230], x: [0, PI], y: [0, 1.25] };
const inProfile = placeIn(profile);
const waves: Graph = { at: [60, 60, 560, 290], x: [0, PI], y: [-0.55, 1.4] };

const lesson: Lesson = {
  id: "finite-fourier-transform",
  course: "Math 2227",
  title: "Finite Fourier transforms",
  topics: ["Finite transformation"],
  asked:
    "Not asked by its name so far. But the Laplace questions in the finals of 2020, 2021 and 2022, for 6 marks each, can be solved with it.",
  recap: "write",
  stages: {
    rod: {
      label:
        "A hot rod between two blocks of ice. Above it, its temperature. It starts at a hundred everywhere, and then it falls from the ends inwards.",
      draw: [
        graph({
          ...profile,
          curves: [
            { f: () => 1, part: "start" },
            { f: warmth(0.03), part: "later", tone: "action" },
            { f: warmth(0.35), part: "later", tone: "action" },
            { f: warmth(1.1), part: "later", tone: "action" },
          ],
        }),
        text(130, 25, "u(x, t)"),
        text(340, 66, "start: 100", { part: "start" }),
        text(340, 238, "later", { part: "later", tone: "action" }),
        box(inProfile(0, 0)[0], 300, 540, 50, "rod", { part: "rod" }),
        box(5, 295, 60, 60, "ice", { part: "ice" }),
        box(615, 295, 60, 60, "ice", { part: "ice" }),
        text(70, 390, "0"),
        text(610, 390, "π"),
      ],
    },
    fit: {
      label:
        "Three sine waves on the rod. Each one is zero at both ends. The second has two arches, and the third has three.",
      draw: [
        graph({
          at: [70, 60, 540, 270],
          x: [0, PI],
          y: [-1.2, 1.2],
          xMarks: [[PI, "π"]],
          curves: [
            { f: Math.sin, part: "one", tone: "action" },
            { f: (x) => Math.sin(2 * x), part: "two" },
            { f: (x) => Math.sin(3 * x), part: "three", dashed: true },
          ],
        }),
        text(340, 40, "sin x, sin 2x, sin 3x"),
      ],
    },
    pair: {
      steps: [
        "There: ${S(n) = \\displaystyle\\int_0^{\\pi} F(x)\\sin nx\\,dx}$",
        "Back: ${F(x) = \\dfrac2\\pi\\textstyle\\sum S(n)\\sin nx}$",
        "Length $l$: ${\\dfrac{n\\pi x}{l}}$ for $nx$, and $\\dfrac2l$",
        "Cosine: ${C(n) = \\displaystyle\\int_0^{\\pi} F(x)\\cos nx\\,dx}$",
        "Its way back starts with $C(0)/\\pi$",
      ],
    },
    twice: {
      steps: [
        "${\\displaystyle\\int_0^{\\pi} F''\\sin nx\\,dx}$",
        "${= [F'\\sin nx]_0^{\\pi} - n\\textstyle\\int_0^{\\pi} F'\\cos nx\\,dx}$",
        "${= 0 - n[F\\cos nx]_0^{\\pi} - n^2 S(n)}$",
        "$F = 0$ at both ends: ${-n^2 S(n)}$",
      ],
    },
    solve: {
      steps: [
        "Transform: ${\\dfrac{dS}{dt} = -n^2 S}$",
        "So ${S = S_0\\,e^{-n^2 t}}$",
        "${S_0 = 100\\displaystyle\\int_0^{\\pi}\\sin nx\\,dx}$",
        "Even $n$: 0. Odd $n$: ${\\dfrac{200}{n}}$",
        "${u = \\dfrac{400}{\\pi}\\displaystyle\\sum_{n\\ \\text{odd}} \\dfrac{e^{-n^2 t}}{n}\\sin nx}$",
      ],
    },
    die: {
      label:
        "The first and the third wave of the rod, at the start and a short time later. The first is still almost as high. The third is nearly gone.",
      draw: [
        graph({
          ...waves,
          curves: [
            {
              f: (x) => (4 / PI) * Math.sin(x),
              part: "start",
              only: true,
            },
            {
              f: (x) => (4 / PI / 3) * Math.sin(3 * x),
              part: "start",
              only: true,
              tone: "action",
            },
            {
              f: (x) => (4 / PI) * Math.exp(-0.2) * Math.sin(x),
              part: "later",
              only: true,
            },
            {
              f: (x) => (4 / PI / 3) * Math.exp(-1.8) * Math.sin(3 * x),
              part: "later",
              only: true,
              tone: "action",
            },
          ],
        }),
        text(340, 28, "t = 0", { part: "start", only: true }),
        text(340, 28, "t = 0.2", { part: "later", only: true }),
        text(500, 90, "n = 1"),
        text(340, 372, "n = 3", { tone: "action" }),
      ],
    },
    write: {
      steps: [
        "Values at the ends: sine. Slopes: cosine",
        "Write the pair, with $l$ if you need it",
        "Transform: $F''$ becomes ${-n^2 S}$",
        "Solve the ordinary equation for $S$",
        "Transform the start or the last edge",
        "Go back: ${u = \\dfrac2\\pi\\displaystyle\\sum S\\sin nx}$",
      ],
    },
  },
  scenes: [
    {
      id: "rod",
      title: "A rod between two pieces of ice",
      lines: [
        {
          say: "A hot rod lies between two pieces of ice. How warm is it at each place, after some time?",
          cue: "rod:rod,ice,start",
        },
        {
          say: "Heat flows out at the ends, so the temperature falls there first.",
          cue: "rod:rod,ice,later",
          formula:
            "\\dfrac{\\partial u}{\\partial t} = \\dfrac{\\partial^2 u}{\\partial x^2}",
        },
        {
          say: "This equation has two variables, x and t. A transform takes one of them away.",
          text: "This equation has two variables, $x$ and $t$. A transform takes one of them away.",
          cue: "rod:rod,later",
        },
      ],
    },
    {
      id: "pair",
      title: "Only waves that fit",
      lines: [
        {
          say: "The rod is finite. So we need only the waves that fit between its ends. They are zero at both.",
          cue: "fit:one,two,three",
          formula: "\\sin nx, \\quad n = 1, 2, 3, \\ldots",
        },
        {
          say: "The finite sine transform asks how much of wave number n is in F. You get one number for each n.",
          text: "The finite sine transform asks how much of wave number $n$ is in $F$. You get one number for each $n$.",
          cue: "pair:1",
        },
        {
          say: "The way back is a sum, and it is just the half range sine series.",
          cue: "pair:2",
        },
        {
          say: "For a rod of length l, stretch the waves. And there is a cosine pair too, with an extra first term.",
          text: "For a rod of length $l$, stretch the waves. And there is a cosine pair too, with an extra first term.",
          cue: "pair:5",
        },
      ],
    },
    {
      id: "twice",
      title: "Two derivatives become a factor",
      lines: [
        {
          say: "Why does this help? Transform the second derivative, and integrate by parts.",
          cue: "twice:2",
        },
        {
          say: "The first bracket is zero, because the sine is zero at both ends.",
          cue: "twice:3",
        },
        {
          say: "The second is zero, because F is zero at both ends. So two derivatives become a factor, minus n squared.",
          text: "The second is zero, because $F$ is zero at both ends. So two derivatives become a factor, $-n^2$.",
          cue: "twice:4",
          formula: "F'' \\;\\longrightarrow\\; -n^2 S(n)",
        },
      ],
      stop: {
        question:
          "The ends of a rod are wrapped up, so no heat flows out there: $F' = 0$ at both ends. Which transform fits?",
        choices: [
          "The sine transform, because $\\sin 0 = 0$",
          "The cosine transform, because its bracket holds $F'$",
          "Both work in the same way",
          "None, because $F$ is not known at the ends",
        ],
        answer: 1,
        because:
          "With cosines, by parts gives $[F'\\cos nx]$ first, and that is zero here. The sine would leave you with the unknown value of $F$ at the ends.",
      },
    },
    {
      id: "solve",
      title: "The rod cools down",
      lines: [
        {
          say: "Transform both sides. Now only the time is left, and the equation is a simple one.",
          cue: "solve:2",
        },
        {
          say: "S nought comes from the start. There the whole rod had a hundred degrees.",
          text: "$S_0$ comes from the start. There the whole rod had 100 degrees.",
          cue: "solve:4",
        },
        {
          say: "Go back, and you have the temperature at every place and time.",
          cue: "solve:5",
        },
        {
          say: "Look at what the formula says. At the start, there are many waves.",
          cue: "die:start",
          formula: "\\dfrac{e^{-n^2 t}}{n}",
        },
        {
          say: "The third dies nine times as fast as the first. So soon only one smooth arch is left.",
          cue: "die:later",
        },
      ],
      stop: {
        question:
          "A plate follows Laplace's equation, $u_{xx} + u_{yy} = 0$, with $u = 0$ on the edges $x = 0$ and $x = \\pi$. What do you get after the sine transform in $x$?",
        choices: [
          "$S'' = n^2 S$, with derivatives in $y$",
          "$S' = -n^2 S$, with a derivative in $t$",
          "$S'' = -n^2 S$, with derivatives in $y$",
          "$S = 0$ for every $n$",
        ],
        answer: 0,
        because:
          "$u_{xx}$ becomes $-n^2 S$, so $-n^2 S + S'' = 0$. The solutions are $e^{ny}$ and $e^{-ny}$, or $\\sinh ny$ and $\\cosh ny$.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Look at the ends first. Given values mean sine. Given slopes mean cosine.",
          cue: "write:1",
        },
        {
          say: "Write the pair, and transform the equation. Show that the end terms are zero.",
          cue: "write:3",
        },
        {
          say: "Solve for S. Then use the start, or the last edge, to find its constant.",
          text: "Solve for $S$. Then use the start, or the last edge, to find its constant.",
          cue: "write:5",
        },
        {
          say: "Go back with the sum, and write out two or three terms.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const n = rand.of([1, 3, 5]);
    const c = rand.of([2, 4, 5]);
    const l = rand.of([2, 3, 4]);
    const m = rand.of([1, 2]);
    const start = rand.of([20, 40, 80]);
    const t = rand.of([1, 1.5, 2]);
    const middle = ((4 * start) / PI) * Math.exp(-t);
    return [
      number(
        `$F(x) = ${c}$ for $0 < x < \\pi$. How big is its finite sine transform $S(n) = \\displaystyle\\int_0^{\\pi} F(x)\\sin nx\\,dx$ for $n = ${n}$? Give a decimal number.`,
        (2 * c) / n,
        "",
        `$S(n) = ${c}\\cdot\\dfrac{1 - \\cos n\\pi}{n} = \\dfrac{${2 * c}}{${n}} = ${tidy((2 * c) / n, 3)}$, because $\\cos ${n === 1 ? "" : n}\\pi = -1$.`,
      ),
      sort(
        rand,
        "Which transform fits these ends?",
        {
          Sine: ["Both ends lie in ice", "$u = 0$ at $x = 0$ and $x = \\pi$"],
          Cosine: [
            "Both ends are wrapped up",
            "$u_x = 0$ at $x = 0$ and $x = \\pi$",
          ],
        },
        "Values at the ends are used by the sine transform, and slopes by the cosine transform. No heat flow means that the slope is zero.",
      ),
      number(
        `A rod has the length $l = ${l}$, and $F = 0$ at both ends. The transform of $F''$ is $-k\\,S(${m})$ for $n = ${m}$. How big is $k$? Give a decimal number.`,
        ((m * PI) / l) ** 2,
        "",
        `The wave is $\\sin\\dfrac{n\\pi x}{l}$, so $k = \\left(\\dfrac{n\\pi}{l}\\right)^2 = \\left(\\dfrac{${m === 1 ? "" : m}\\pi}{${l}}\\right)^2 = ${tidy(((m * PI) / l) ** 2, 3)}$.`,
      ),
      number(
        `A rod with the ends at 0 °C follows $u = \\dfrac{${4 * start}}{\\pi}\\left(e^{-t}\\sin x + \\dfrac{e^{-9t}}{3}\\sin 3x + \\ldots\\right)$. How warm is its middle, $x = \\dfrac\\pi2$, at $t = ${t}$? One term is enough.`,
        middle,
        "°C",
        `$\\dfrac{${4 * start}}{\\pi}e^{-${t}} = ${tidy(middle, 1)}$ °C. The next term has $e^{-${9 * t}}$, so it is far too small to matter.`,
      ),
      choice(
        rand,
        "The left end is kept at $F(0) = 5$, and $F(\\pi) = 0$. What is the sine transform of $F''$?",
        ["$5n - n^2 S(n)$", "$-n^2 S(n)$", "$5 - n^2 S(n)$", "$5n + n^2 S(n)$"],
        "$-n[F\\cos nx]_0^{\\pi} = -n(0 - 5) = 5n$. An end that is not zero leaves a term behind.",
      ),
      order(
        rand,
        "Solve the heat equation for a rod with cold ends. What comes first?",
        [
          "Choose the sine transform, because of the ends",
          "Transform the equation",
          "Solve $S' = -n^2 S$",
          "Find $S_0$ from the start",
          "Go back with the sum",
        ],
        "First take $x$ away, then solve in $t$, and at the end bring $x$ back.",
      ),
    ];
  },
  written: [
    (rand) => {
      const k = rand.of([2, 3, 4]);
      const start = rand.of([25, 50, 60]);
      return {
        ask: `Solve $\\dfrac{\\partial u}{\\partial t} = ${k}\\dfrac{\\partial^2 u}{\\partial x^2}$ for $0 < x < \\pi$, $t > 0$, with a finite Fourier transform. $u(0, t) = u(\\pi, t) = 0$ and $u(x, 0) = ${start}$.`,
        guide: [
          [
            1,
            "Choose the finite sine transform, because $u$ is given at the ends: $S(n, t) = \\displaystyle\\int_0^{\\pi} u\\sin nx\\,dx$",
          ],
          [
            2,
            `By parts twice, with the end terms zero: $\\dfrac{dS}{dt} = -${k}n^2 S$`,
          ],
          [1, `$S = S_0\\,e^{-${k}n^2 t}$`],
          [
            1,
            `$S_0 = \\displaystyle\\int_0^{\\pi} ${start}\\sin nx\\,dx = \\dfrac{${start}(1 - \\cos n\\pi)}{n}$`,
          ],
          [
            1,
            `$u = \\dfrac2\\pi\\displaystyle\\sum S\\sin nx = \\dfrac{${4 * start}}{\\pi}\\left(e^{-${k}t}\\sin x + \\dfrac{e^{-${9 * k}t}}{3}\\sin 3x + \\ldots\\right)$`,
          ],
        ],
      };
    },
    () => ({
      ask: "Find the finite Fourier sine transform and the finite Fourier cosine transform of $F(x) = 3x$ for $0 < x < 2$.",
      guide: [
        [
          1,
          "$l = 2$: $S(n) = \\displaystyle\\int_0^2 3x\\sin\\dfrac{n\\pi x}{2}\\,dx$ and $C(n) = \\displaystyle\\int_0^2 3x\\cos\\dfrac{n\\pi x}{2}\\,dx$",
        ],
        [
          2,
          "$S(n) = 3\\left[-\\dfrac{2x}{n\\pi}\\cos\\dfrac{n\\pi x}{2} + \\dfrac{4}{n^2\\pi^2}\\sin\\dfrac{n\\pi x}{2}\\right]_0^2 = -\\dfrac{12\\cos n\\pi}{n\\pi}$",
        ],
        [
          2,
          "$C(n) = 3\\left[\\dfrac{2x}{n\\pi}\\sin\\dfrac{n\\pi x}{2} + \\dfrac{4}{n^2\\pi^2}\\cos\\dfrac{n\\pi x}{2}\\right]_0^2 = \\dfrac{12(\\cos n\\pi - 1)}{n^2\\pi^2}$",
        ],
        [1, "$n = 0$ alone: $C(0) = \\displaystyle\\int_0^2 3x\\,dx = 6$"],
      ],
    }),
  ],
  past: {
    test: [],
    final: [
      "22513151-a32e-4db8-88b4-b86d352db791",
      "64ffb9de-9af7-4af4-badc-cc7bb2d95f87",
    ],
  },
};
export default lesson;

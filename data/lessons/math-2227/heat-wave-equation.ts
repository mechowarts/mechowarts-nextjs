import {
  arrow,
  dot,
  graph,
  placeIn,
  text,
  type Graph,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { tidy } from "./parts";

const PI = Math.PI;
const hill = (x: number) => Math.exp(-1.4 * x * x);

const rope: Graph = { at: [40, 60, 600, 250], x: [-6, 6], y: [0, 1.25] };
const onRope = placeIn(rope);
const string: Graph = { at: [70, 60, 540, 260], x: [0, PI], y: [-0.35, 1.2] };
const onString = placeIn(string);
const ground: Graph = { at: [80, 60, 540, 290], x: [0, 6], y: [-1.15, 1.15] };

const lesson: Lesson = {
  id: "heat-wave-equation",
  course: "Math 2227",
  title: "The wave equation and the heat equation",
  topics: ["Laplace equations"],
  asked:
    "In the finals of 2021 and 2023, for 4 or 6 marks, and in the class test of 2022. You solve one of the two equations for given ends and a given start.",
  recap: "write",
  stages: {
    runs: {
      label:
        "A long rope with a hill in the middle. When you let go, it splits into two hills of half the height. One runs to the left, and one to the right.",
      draw: [
        graph({
          ...rope,
          curves: [
            { f: hill, part: "start" },
            {
              f: (x) => (hill(x - 3) + hill(x + 3)) / 2,
              part: "later",
              tone: "action",
            },
          ],
        }),
        text(onRope(1.15, 0)[0] + 40, 90, "t = 0", { part: "start" }),
        arrow(onRope(3, 0)[0] - 35, 175, onRope(3, 0)[0] + 45, 175, {
          part: "later",
          tone: "action",
        }),
        arrow(onRope(-3, 0)[0] + 35, 175, onRope(-3, 0)[0] - 45, 175, {
          part: "later",
          tone: "action",
        }),
        text(onRope(3, 0)[0], 145, "speed c", {
          part: "later",
          tone: "action",
        }),
        text(onRope(-3, 0)[0], 145, "speed c", {
          part: "later",
          tone: "action",
        }),
        text(620, 345, "x"),
      ],
    },
    change: {
      steps: [
        "New: ${p = x + ct}$, ${q = x - ct}$",
        "${u_{xx} = u_{pp} + 2u_{pq} + u_{qq}}$",
        "${u_{tt} = c^2(u_{pp} - 2u_{pq} + u_{qq})}$",
        "Put in: ${4c^2u_{pq} = 0}$",
        "Integrate twice: ${u = f(p) + g(q)}$",
      ],
    },
    string: {
      label:
        "A string between two fixed ends, pulled up in the middle. Its first wave is one big arch. Its third wave is small, with three arches.",
      draw: [
        graph({
          ...string,
          curves: [
            {
              f: (x) => 1 - Math.abs(x - PI / 2) / (PI / 2),
              part: "start",
            },
            {
              f: (x) => (8 / PI / PI) * Math.sin(x),
              part: "one",
              only: true,
              tone: "action",
            },
            {
              f: (x) => (-8 / 9 / PI / PI) * Math.sin(3 * x),
              part: "one",
              only: true,
              tone: "action",
            },
          ],
        }),
        dot(...onString(0, 0), { part: "ends" }),
        dot(...onString(PI, 0), { part: "ends" }),
        text(170, 105, "at rest", { part: "start" }),
        text(500, 118, "n = 1", { part: "one", only: true, tone: "action" }),
        text(340, 330, "n = 3", { part: "one", only: true, tone: "action" }),
        text(100, 290, "0"),
        text(610, 290, "l"),
      ],
    },
    ground: {
      label:
        "The temperature in the ground against the depth, between two falling curves. In summer it is highest at the surface. In autumn the surface has cooled, and the warmest place is a little deeper.",
      draw: [
        graph({
          ...ground,
          curves: [
            {
              f: (x) => Math.exp(-0.75 * x),
              part: "edge",
              tone: "soft",
              dashed: true,
            },
            {
              f: (x) => -Math.exp(-0.75 * x),
              part: "edge",
              tone: "soft",
              dashed: true,
            },
            {
              f: (x) => Math.exp(-0.75 * x) * Math.sin(PI / 2 - 0.75 * x),
              part: "summer",
              tone: "action",
            },
            {
              f: (x) => Math.exp(-0.75 * x) * Math.sin(0.75 * x),
              part: "autumn",
            },
          ],
        }),
        text(115, 30, "u"),
        text(560, 245, "depth x"),
        text(215, 80, "summer", { part: "summer", tone: "action" }),
        text(330, 148, "autumn", { part: "autumn" }),
      ],
    },
    damped: {
      steps: [
        "Try ${u = u_0\\,e^{-kx}\\sin(\\omega t - kx)}$",
        "${u_t = \\omega u_0\\,e^{-kx}\\cos(\\omega t - kx)}$",
        "${u_{xx} = 2k^2 u_0\\,e^{-kx}\\cos(\\omega t - kx)}$",
        "${u_t = h^2u_{xx}}$ needs ${\\omega = 2h^2k^2}$",
        "So ${k = \\sqrt{\\dfrac{\\omega}{2h^2}}}$",
      ],
    },
    write: {
      steps: [
        "Wave: $u_{tt}$. Heat: only $u_t$",
        "D'Alembert: ${p = x + ct}$, ${q = x - ct}$",
        "Then ${u_{pq} = 0}$, so ${u = f(p) + g(q)}$",
        "String: ${u = \\sum b_n\\sin\\dfrac{n\\pi x}{l}\\cos\\dfrac{n\\pi ct}{l}}$",
        "$b_n$: half range sine series of the start",
        "Ground: ${u_0\\,e^{-kx}\\sin(\\omega t - kx)}$",
      ],
    },
  },
  scenes: [
    {
      id: "runs",
      title: "A hill runs along a rope",
      lines: [
        {
          say: "Pull up a long rope, and let it go. The hill splits, and two halves run apart with the speed c.",
          text: "Pull up a long rope, and let it go. The hill splits, and two halves run apart with the speed $c$.",
          cue: "runs:start,later",
          formula: "u_{tt} = c^2u_{xx}",
        },
        {
          say: "A shape that runs to the right is f of x minus c t. After the time t, it stands c t further on.",
          text: "A shape that runs to the right is ${f(x - ct)}$. After the time $t$, it stands $ct$ further on.",
          cue: "runs:later",
          formula: "u = f(x - ct)",
        },
        {
          say: "D'Alembert took this idea, and made the two running places his new variables, p and q.",
          text: "D'Alembert took this idea, and made the two running places his new variables, $p$ and $q$.",
          cue: "change:1",
          formula: "u_{tt} = c^2u_{xx}",
        },
        {
          say: "Use the chain rule twice for x, and twice for t. Only the middle term gets another sign.",
          text: "Use the chain rule twice for $x$, and twice for $t$. Only the middle term gets another sign.",
          cue: "change:3",
        },
        {
          say: "Nearly everything cancels. What is left says that u is a function of p plus a function of q.",
          text: "Nearly everything cancels. What is left says that $u$ is a function of $p$ plus a function of $q$.",
          cue: "change:5",
          formula: "u = f(x + ct) + g(x - ct)",
        },
      ],
      stop: {
        question: "Which of these runs to the left with the speed 3?",
        choices: [
          "$f(x - 3t)$",
          "$f(x + 3t)$",
          "$f(3x + t)$",
          "$f(x)\\cos 3t$",
        ],
        answer: 1,
        because:
          "The shape stays where $x + 3t$ stays the same. When $t$ grows, $x$ has to get smaller, so it runs to the left.",
      },
    },
    {
      id: "string",
      title: "A string with two fixed ends",
      lines: [
        {
          say: "A guitar string has two fixed ends. So separate the variables, and x gets sines that are zero at both ends.",
          text: "A guitar string has two fixed ends. So separate the variables, and $x$ gets sines that are zero at both ends.",
          cue: "string:ends,start",
          formula: "\\sin\\dfrac{n\\pi x}{l}",
        },
        {
          say: "It starts at rest. So in time there are only cosines, because their slope is zero at the start.",
          cue: "string:start",
          formula: "\\sin\\dfrac{n\\pi x}{l}\\,\\cos\\dfrac{n\\pi ct}{l}",
        },
        {
          say: "Its first shape gives the numbers b n, with a half range sine series.",
          text: "Its first shape gives the numbers $b_n$, with a half range sine series.",
          cue: "string:start",
          formula:
            "b_n = \\dfrac2l\\int_0^l u(x, 0)\\sin\\dfrac{n\\pi x}{l}\\,dx",
        },
        {
          say: "Pull it up by one in the middle. Then the third wave is only a ninth as high as the first. So you hear the first one as the tone.",
          cue: "string:one",
          formula: "b_n = \\dfrac{8}{n^2\\pi^2}\\sin\\dfrac{n\\pi}{2}",
        },
      ],
    },
    {
      id: "ground",
      title: "Summer and winter in the ground",
      lines: [
        {
          say: "Heat is different. It has only the first derivative in time, so nothing swings back by itself.",
          cue: "ground:summer",
          formula: "u_t = h^2u_{xx}",
        },
        {
          say: "But the sun warms and cools the surface again and again. What happens deep in the ground?",
          cue: "ground:summer,autumn",
          formula: "u(0, t) = u_0\\sin\\omega t",
        },
        {
          say: "The same swing goes down, but it gets smaller, and it comes later. So try a wave with a falling power of e.",
          text: "The same swing goes down, but it gets smaller, and it comes later. So try a wave with a falling power of $e$.",
          cue: "ground:edge,autumn",
          formula: "u = u_0\\,e^{-kx}\\sin(\\omega t - kx)",
        },
        {
          say: "Put it in, and compare both sides. Only one k makes them equal.",
          text: "Put it in, and compare both sides. Only one $k$ makes them equal.",
          cue: "damped:5",
        },
        {
          say: "Fast swings have a large k, so they die near the surface. The day stays in the top, and the year goes deep.",
          text: "Fast swings have a large $k$, so they die near the surface. The day stays in the top, and the year goes deep.",
          cue: "ground:edge,summer",
          formula: "k = \\sqrt{\\dfrac{\\omega}{2h^2}}",
        },
      ],
      stop: {
        question:
          "$e^{+kx}\\sin(\\omega t + kx)$ also solves the heat equation. Why do we leave it out?",
        choices: [
          "It has the wrong value at $x = 0$",
          "It would grow without end deep in the ground",
          "It is not periodic in time",
          "It runs too slowly",
        ],
        answer: 1,
        because:
          "At $x = 0$ it is $\\sin\\omega t$, just like the other. But it grows with the depth, and the ground cannot get hotter and hotter. Write “$u$ is finite” in your answer.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Look at the time derivative first. Two mean a wave, and one means heat.",
          cue: "write:1",
        },
        {
          say: "For d'Alembert, write p and q, and show the chain rule for both second derivatives.",
          text: "For d'Alembert, write $p$ and $q$, and show the chain rule for both second derivatives.",
          cue: "write:3",
        },
        {
          say: "For a string, say which end or start removes which part. Then find b n.",
          text: "For a string, say which end or start removes which part. Then find $b_n$.",
          cue: "write:5",
        },
        {
          say: "For a swinging surface, give the falling wave, and show where k comes from.",
          text: "For a swinging surface, give the falling wave, and show where $k$ comes from.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const c = rand.of([2, 3, 5]);
    const t = rand.of([2, 3, 4]);
    const [w, h2, k] = rand.of([
      [8, 1, 2],
      [18, 1, 3],
      [4, 2, 1],
      [2, 4, 0.5],
    ]);
    const u0 = rand.of([10, 12, 20]);
    const depth = rand.of([1, 1.5, 2]);
    const swing = u0 * Math.exp(-depth);
    return [
      sort(
        rand,
        "Which equation is it?",
        {
          Wave: ["$u_{tt} = 4u_{xx}$", "$u_{xx} - u_{tt} = 0$"],
          Heat: ["$u_t = 4u_{xx}$", "$u_{xx} - 2u_t = 0$"],
          Laplace: ["$u_{xx} + u_{yy} = 0$", "$u_{yy} = -u_{xx}$"],
        },
        "Two time derivatives mean a wave, and one means heat. Without time, it is Laplace's equation.",
      ),
      number(
        `A long rope follows $u_{tt} = ${c * c}u_{xx}$. How far does a hill run in ${t} seconds, if $x$ is in metres?`,
        c * t,
        "m",
        `$c^2 = ${c * c}$, so $c = ${c}$ m/s. In ${t} s that is ${c * t} m.`,
      ),
      choice(
        rand,
        "A string is held in some shape, and then let go. Which function of time does each wave get?",
        [
          "$\\cos\\dfrac{n\\pi ct}{l}$",
          "$\\sin\\dfrac{n\\pi ct}{l}$",
          "$e^{-n\\pi ct/l}$",
          "$\\cos\\dfrac{n\\pi x}{l}$",
        ],
        "At rest means $u_t = 0$ at $t = 0$. The cosine has a zero slope there. A sine would start with a push. A power of $e$ belongs to heat.",
      ),
      number(
        `The surface of a body swings with $\\omega = ${w}$, and $u_t = ${h2 === 1 ? "" : h2}u_{xx}$ holds inside. How big is $k$ in $e^{-kx}\\sin(\\omega t - kx)$?`,
        k,
        "",
        `$h^2 = ${h2}$, so $k = \\sqrt{\\dfrac{${w}}{2 \\cdot ${h2}}} = ${k}$.`,
      ),
      number(
        `The surface swings by ${u0} °C to each side, and $k = 1$ per metre. By how much does it swing in a depth of ${depth} m?`,
        swing,
        "°C",
        `$${u0}\\,e^{-kx} = ${u0}\\,e^{-${depth}} = ${tidy(swing, 2)}$ °C.`,
      ),
      order(
        rand,
        "Find d'Alembert's solution. What comes first?",
        [
          "Set $p = x + ct$ and $q = x - ct$",
          "Use the chain rule for $u_{xx}$ and $u_{tt}$",
          "Put both in, so $u_{pq} = 0$",
          "Integrate over $q$ and over $p$",
          "Write $u = f(x + ct) + g(x - ct)$",
        ],
        "Every “constant” of an integration over $q$ may still depend on $p$. That is why two free functions come out.",
      ),
    ];
  },
  written: [
    (rand) => {
      const c = rand.of([2, 3, 4]);
      const height = rand.of([2, 4, 6]);
      const half = height === 2 ? "" : height / 2;
      return {
        ask: `Solve $u_{tt} = ${c * c}u_{xx}$ for a very long string with d'Alembert's method. It starts at rest, with $u(x, 0) = ${height}\\sin x$.`,
        guide: [
          [1, `$c = ${c}$. Set $p = x + ${c}t$ and $q = x - ${c}t$`],
          [
            1,
            `$u_{xx} = u_{pp} + 2u_{pq} + u_{qq}$ and $u_{tt} = ${c * c}(u_{pp} - 2u_{pq} + u_{qq})$`,
          ],
          [1, `So $u_{pq} = 0$, and $u = f(x + ${c}t) + g(x - ${c}t)$`],
          [
            1,
            "At rest: $f'(x) - g'(x) = 0$, so $f$ and $g$ are equal, up to a constant",
          ],
          [
            1,
            `$f + g = ${height}\\sin x$, so $u = ${half}\\sin(x + ${c}t) + ${half}\\sin(x - ${c}t)$`,
          ],
          [1, `The same in short: $u = ${height}\\sin x\\cos ${c}t$`],
        ],
      };
    },
    (rand) => {
      const [w, h2, k] = rand.of([
        [8, 1, 2],
        [4, 2, 1],
        [16, 2, 2],
      ]);
      const u0 = rand.of([5, 8, 15]);
      const kx = k === 1 ? "x" : `${k}x`;
      const eq = h2 === 1 ? "" : h2;
      return {
        ask: `The heat equation $u_t = ${eq}u_{xx}$ holds for $x > 0$. The end has $u(0, t) = ${u0}\\cos ${w}t$, and $u$ stays finite far away. Find $u(x, t)$.`,
        guide: [
          [
            1,
            `The end swings, so everything swings with $\\omega = ${w}$. Try $u = ${u0}\\,e^{-kx}\\cos(${w}t - kx)$`,
          ],
          [1, `$u_t = -${w * u0}\\,e^{-kx}\\sin(${w}t - kx)$`],
          [2, `$u_{xx} = -${2 * u0}k^2\\,e^{-kx}\\sin(${w}t - kx)$`],
          [
            1,
            `Compare: $${w} = ${2 * h2}k^2$, so $k = ${k}$. The plus sign goes out, because $u$ is finite`,
          ],
          [1, `$u = ${u0}\\,e^{-${kx}}\\cos(${w}t - ${kx})$`],
        ],
      };
    },
  ],
  past: {
    test: ["ef293a81-9ef7-47c4-89f8-984b10dc8763"],
    final: [
      "9dcb270e-51c1-4e6a-822d-26ce8cea06da",
      "18ad6070-a417-4600-94b7-dba436b00fc0",
    ],
  },
};
export default lesson;

import { arrow, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { hatch, plane, tidy } from "./parts";

const from = plane({
  zero: [140, 260],
  unit: 62,
  left: 120,
  right: 160,
  up: 220,
  down: 130,
});
const to = plane({
  zero: [500, 260],
  unit: 62,
  left: 120,
  right: 160,
  up: 220,
  down: 130,
  names: ["u", "v"],
});
const middle = plane({ zero: [340, 210], unit: 100, left: 270, right: 270 });
const values = plane({
  zero: [340, 210],
  unit: 100,
  left: 270,
  right: 270,
  names: ["u", "v"],
});

const lesson: Lesson = {
  id: "complex-functions",
  course: "Math 2227",
  title: "Complex functions: limits and continuity",
  topics: [
    "General functions of a complex variable",
    "Limits and continuity of a function of complex variables",
  ],
  asked:
    "In the finals of 2019 to 2022, mostly as proofs of 4 marks about a limit or about continuity. The class test of 2021 had two, for 7 marks each.",
  recap: "write",
  stages: {
    map: {
      label:
        "Two planes side by side. The function sends the point z of the left plane to the point w of the right plane, with the coordinates u and v.",
      draw: [
        from.axes,
        from.dot(1.5, 0.8, { part: "z" }),
        text(...from.at(1.8, 1.15), "z", { part: "z" }),
        arrow(275, 60, 385, 60, { part: "z w", tone: "action" }),
        text(330, 30, "f", { part: "z w", tone: "action" }),
        to.axes,
        to.line(1.61, 0, 1.61, 2.4, { part: "uv", dashed: true }),
        to.line(0, 2.4, 1.61, 2.4, { part: "uv", dashed: true }),
        to.dot(1.61, 2.4, { part: "w", tone: "action" }),
        text(...to.at(1.95, 2.75), "w", { part: "w", tone: "action" }),
      ],
    },
    cosine: {
      steps: [
        "$\\cos(x + iy)$",
        "$= \\cos x\\cos iy - \\sin x\\sin iy$",
        "$\\cos iy = \\cosh y$ and $\\sin iy = i\\sinh y$",
        "$u = \\cos x\\cosh y$",
        "$v = -\\sin x\\sinh y$",
      ],
    },
    loop: {
      label:
        "On the left, z walks once around zero. On the right, its square root only makes half a turn, and ends at minus one instead of one.",
      draw: [
        from.axes,
        from.turn(0, 0, 1.4, 6, 350, { part: "walk", tone: "action" }),
        text(...from.at(-1.2, 1.7), "z", { part: "walk", tone: "action" }),
        from.dot(0, 0, { part: "zero" }),
        text(...from.at(-0.35, -0.4), "0", { part: "zero" }),
        from.trace(
          (t) => [t, 0.09 * Math.sin(16 * t)],
          0,
          2.3,
          { part: "cut", only: true, tone: "action" },
          160,
        ),
        to.axes,
        to.turn(0, 0, 1.4, 3, 175, { part: "half", tone: "action" }),
        to.dot(1.4, 0, { part: "half" }),
        to.dot(-1.4, 0, { part: "half" }),
        text(...to.at(1.4, -0.45), "1", { part: "half" }),
        text(...to.at(-1.4, -0.45), "−1", { part: "half" }),
        text(...to.at(0.75, 1.75), "√z", { part: "half", tone: "action" }),
      ],
    },
    sides: {
      label:
        "Arrows come to the point zero from every side. Along the real axis the value is one. Along the imaginary axis it is zero.",
      draw: [
        [20, 65, 155, 200, 245, 335].map((a) => {
          const [c, s] = [
            Math.cos((a * Math.PI) / 180),
            Math.sin((a * Math.PI) / 180),
          ];
          return middle.arrow(1.6 * c, 1.6 * s, 0.25 * c, 0.25 * s, {
            part: "all",
            tone: "soft",
          });
        }),
        middle.axes,
        middle.arrow(2, 0, 0.12, 0, { part: "right", tone: "action" }),
        middle.arrow(-2, 0, -0.12, 0, { part: "right", tone: "action" }),
        text(...middle.at(1.9, 0.32), "f = 1", {
          part: "right",
          tone: "action",
        }),
        middle.arrow(0, 1.6, 0, 0.12, { part: "up", tone: "action" }),
        middle.arrow(0, -1.6, 0, -0.12, { part: "up", tone: "action" }),
        text(...middle.at(0.55, -1.45), "f = 0", {
          part: "up",
          tone: "action",
        }),
        middle.dot(0, 0),
      ],
    },
    discs: {
      label:
        "A small disc of radius delta around z nought goes into the disc of radius epsilon around L.",
      draw: [
        hatch((x, y) => Math.hypot(x - 150, y - 210) < 70, {
          part: "delta",
          tone: "soft",
        }),
        plane({ zero: [150, 210], unit: 70 }).circle(0, 0, 1, {
          part: "delta",
          dashed: true,
        }),
        text(150, 320, "around z_0: δ", { part: "delta" }),
        arrow(250, 210, 380, 210, { tone: "action" }),
        text(315, 180, "f", { tone: "action" }),
        hatch((x, y) => Math.hypot(x - 500, y - 210) < 100, {
          part: "epsilon",
          tone: "soft",
        }),
        plane({ zero: [500, 210], unit: 100 }).circle(0, 0, 1, {
          part: "epsilon",
          dashed: true,
          tone: "action",
        }),
        text(500, 345, "around L: ε", { part: "epsilon", tone: "action" }),
      ],
    },
    two: {
      label:
        "Two separate discs around the values L one and L two. They do not touch, so f can’t be in both.",
      draw: [
        [
          [180, "L_1"],
          [500, "L_2"],
        ].map(([x, name]) => [
          plane({ zero: [Number(x), 190], unit: 115 }).circle(0, 0, 1, {
            tone: "action",
            dashed: true,
          }),
          plane({ zero: [Number(x), 190], unit: 115 }).dot(0, 0),
          text(Number(x), 155, String(name)),
        ]),
        text(340, 360, "f can’t be in both", { tone: "action" }),
      ],
    },
    unique: {
      steps: [
        "Say $f$ has two limits, $L_1$ and $L_2$",
        "Near $z_0$ both $|f - L_1|$ and $|f - L_2|$ are below $\\varepsilon/2$",
        "$|L_1 - L_2| \\le |L_1 - f| + |f - L_2| < \\varepsilon$",
        "This holds for every $\\varepsilon$, so $L_1 = L_2$",
      ],
    },
    jump: {
      label:
        "The values of f come closer and closer to L. The value at z nought itself lies somewhere else.",
      draw: [
        values.axes,
        [0.5, 0.8, 1.15, 1.6, 2.1].map((t) =>
          values.dot(0.9 - t, 0.9 - 0.55 * t - 0.12 * t * t, { part: "near" }),
        ),
        values.circle(0.9, 0.9, 0.09, { part: "near", tone: "action" }),
        text(...values.at(1.2, 1.25), "L", { part: "near", tone: "action" }),
        values.dot(1.7, -0.8, { part: "moved", tone: "action" }),
        text(...values.at(1.7, -1.15), "f(z_0)", {
          part: "moved",
          tone: "action",
        }),
      ],
    },
    square: {
      steps: [
        "$|z^2 - z_0^2| = |z - z_0|\\,|z + z_0|$",
        "In $|z| \\le 3$: $|z + z_0| \\le 6$",
        "So $|z^2 - z_0^2| \\le 6|z - z_0|$",
        "Choose $\\delta = \\varepsilon/6$",
        "No $z_0$ in it: uniformly continuous",
      ],
    },
    write: {
      steps: [
        "Split: put $z = x + iy$, sort into $u + iv$",
        "No limit: two ways, two values",
        "Only one limit: $|L_1 - L_2| < \\varepsilon$ for every $\\varepsilon$",
        "Continuous: $\\lim_{z \\to z_0} f(z) = f(z_0)$",
        "$\\delta$ from $\\varepsilon$: split $f(z) - f(z_0)$ into factors, and bound one",
      ],
    },
  },
  scenes: [
    {
      id: "planes",
      title: "From plane to plane",
      lines: [
        {
          say: "A function takes a point of one plane, and gives a point of another plane.",
          cue: "map:z,w",
          formula: "w = f(z)",
        },
        {
          say: "The new point has two coordinates, u and v. So one complex function is two real functions.",
          text: "The new point has two coordinates, $u$ and $v$. So one complex function is two real functions.",
          cue: "map:w,uv",
          formula: "f(z) = u(x, y) + i\\,v(x, y)",
        },
        {
          say: "To find them, put x plus i y for z. Then sort what has an i from what has none.",
          text: "To find them, put $x + iy$ for $z$. Then sort what has an $i$ from what has none.",
          cue: "map:z,w,uv",
          formula: "z^2 = (x^2 - y^2) + i\\,2xy",
        },
        {
          say: "For a cosine, first use the rule for the cosine of a sum.",
          cue: "cosine:2",
          formula: "\\cos z = u + iv",
        },
        {
          say: "Cosine and sine of i y are not strange. They are the hyperbolic functions of y. Now u and v are clear.",
          text: "Cosine and sine of $iy$ are not strange. They are the hyperbolic functions of $y$. Now $u$ and $v$ are clear.",
          cue: "cosine:5",
        },
      ],
    },
    {
      id: "branch",
      title: "Two answers for one point",
      lines: [
        {
          say: "The square of z is one number, so it is single valued. The square root of z has two values, so it is multiple valued.",
          text: "$z^2$ is one number, so it is single valued. $\\sqrt z$ has two values, so it is multiple valued.",
          cue: "loop:walk,half",
          formula: "\\sqrt z = \\sqrt r\\,e^{i\\theta/2}",
        },
        {
          say: "Walk once around zero. The angle of z grows by a full turn, but the angle of its root only by half.",
          text: "Walk once around zero. The angle of $z$ grows by a full turn, but the angle of its root only by half.",
          cue: "loop:walk",
        },
        {
          say: "So you come back to the same z, but with the other root. A point like zero is called a branch point.",
          text: "So you come back to the same $z$, but with the other root. A point like zero is called a branch point.",
          cue: "loop:zero,half",
        },
        {
          say: "To keep one answer, draw a line from zero that no path may cross. That is a branch line.",
          cue: "loop:cut,zero",
        },
      ],
      stop: {
        question: "Which function has a branch point at zero?",
        choices: ["$1/z$", "$\\log z$", "$e^z$", "$z^3$"],
        answer: 1,
        because:
          "$\\log z = \\ln r + i\\theta$. One turn around zero adds $2\\pi i$, so you come back with another value. $1/z$ gets infinite there, but it has only one value.",
      },
    },
    {
      id: "limit",
      title: "A limit from every side",
      lines: [
        {
          say: "A limit asks where f goes, when z comes close to a point. In a plane, z can come from every side.",
          text: "A limit asks where $f$ goes, when $z$ comes close to a point. In a plane, $z$ can come from every side.",
          cue: "sides:all",
          formula: "\\lim_{z \\to z_0} f(z) = L",
        },
        {
          say: "Every way has to lead to the same value. So two ways with two values prove that there is no limit.",
          cue: "sides:all,right,up",
        },
        {
          say: "Take the real part of z, over z. Along the real axis it is one. Along the imaginary axis it is zero. So it has no limit at zero.",
          text: "Take the real part of $z$, over $z$. Along the real axis it is 1. Along the imaginary axis it is 0. So it has no limit at zero.",
          cue: "sides:right,up",
          formula:
            "\\dfrac{\\text{Re}\\,z}{z}: \\quad \\dfrac{x}{x} = 1 \\qquad \\dfrac{0}{iy} = 0",
        },
        {
          say: "The exact words are about discs. Choose any small disc around L. Then a disc around z nought has to go into it.",
          text: "The exact words are about discs. Choose any small disc around $L$. Then a disc around $z_0$ has to go into it.",
          cue: "discs",
          formula:
            "0 < |z - z_0| < \\delta \\Rightarrow |f - L| < \\varepsilon",
        },
        {
          say: "Can there be two limits? Then f would have to be in two discs at once. If the discs are small, they don't touch.",
          text: "Can there be two limits? Then $f$ would have to be in two discs at once. If the discs are small, they don’t touch.",
          cue: "two",
        },
        {
          say: "So a limit is unique. In the exam, write this with the triangle inequality.",
          cue: "unique:4",
          formula: "|L_1 - L_2| < \\varepsilon",
        },
      ],
      stop: {
        question:
          "$f$ goes to 2 along the real axis, and to 2 along the imaginary axis. What do you know about its limit at zero?",
        choices: [
          "The limit is 2",
          "Nothing yet, another way may differ",
          "There is no limit",
          "The limit is $f(0)$",
        ],
        answer: 1,
        because:
          "Two equal ways prove nothing. $2 + xy/(x^2 + y^2)$ is 2 on both axes, but 2.5 on the line $y = x$.",
      },
    },
    {
      id: "continuous",
      title: "Without a break",
      lines: [
        {
          say: "A function is continuous at a point when its limit there is also its value there.",
          cue: "jump:near",
          formula: "\\lim_{z \\to z_0} f(z) = f(z_0)",
        },
        {
          say: "Move only that one value somewhere else. The limit stays where it was, so the function now has a break.",
          cue: "jump:near,moved",
          formula: "\\lim_{z \\to z_0} f(z) \\ne f(z_0)",
        },
        {
          say: "To prove that z squared is continuous, split the difference into two factors.",
          text: "To prove that $z^2$ is continuous, split the difference into two factors.",
          cue: "square:1",
          formula: "f(z) = z^2, \\quad |z| \\le 3",
        },
        {
          say: "Inside a disc of radius three, the second factor is at most six. So take delta as epsilon over six.",
          text: "Inside a disc of radius 3, the second factor is at most 6. So take $\\delta = \\varepsilon/6$.",
          cue: "square:4",
        },
        {
          say: "The same delta works at every point of the disc. That is what uniformly continuous means.",
          text: "The same $\\delta$ works at every point of the disc. That is what uniformly continuous means.",
          cue: "square:5",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "To split a function, put in x plus i y, and collect u and v.",
          text: "To split a function, put in $x + iy$, and collect $u$ and $v$.",
          cue: "write:1",
        },
        {
          say: "To show that there is no limit, find two ways with two values.",
          cue: "write:2",
        },
        {
          say: "To show that it is unique, start with two limits, and squeeze the distance between them.",
          cue: "write:3",
        },
        {
          say: "For continuity, compare the limit with the value. With epsilon and delta, factor the difference.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const [x, y] = rand.of([
      [3, 2],
      [2, 3],
      [4, 2],
      [1, 3],
    ]);
    const m = rand.of([2, 3, 0.5]);
    const slope = (1 - m * m) / (1 + m * m);
    const radius = rand.of([1, 2, 5]);
    const epsilon = rand.of([0.1, 0.2, 0.4]);
    return [
      number(
        `$f(z) = z^2 + z$. What is $u$, its real part, at $z = ${x} + ${y}i$?`,
        x * x - y * y + x,
        "",
        `$u = x^2 - y^2 + x = ${x * x} - ${y * y} + ${x} = ${x * x - y * y + x}$. The minus comes from $i^2 = -1$.`,
      ),
      choice(
        rand,
        "What is the imaginary part of $\\sin(x + iy)$?",
        [
          "$\\cos x\\sinh y$",
          "$\\sin x\\cosh y$",
          "$\\cos x\\sin y$",
          "$-\\sin x\\sinh y$",
        ],
        "$\\sin(x + iy) = \\sin x\\cos iy + \\cos x\\sin iy$. With $\\cos iy = \\cosh y$ and $\\sin iy = i\\sinh y$, only the second part has an $i$.",
      ),
      sort(
        rand,
        "How many values does each one have?",
        {
          "Single valued": ["$z^2 + 1$", "$e^z$", "$1/z$"],
          "Multiple valued": ["$\\log z$", "$z^{1/3}$", "$\\sqrt{z - 1}$"],
        },
        "Roots and logarithms change when you walk around their branch point. Powers with whole numbers and $e^z$ come back to the same value.",
      ),
      number(
        `$z$ goes to zero along the line $y = ${m === 0.5 ? "\\frac{x}{2}" : m + "x"}$. Where does $\\dfrac{x^2 - y^2}{x^2 + y^2}$ go?`,
        slope,
        "",
        `Put in the line: $\\dfrac{1 - ${m * m}}{1 + ${m * m}} = ${tidy(slope)}$. Another line gives another number, so this function has no limit at zero.`,
      ),
      order(
        rand,
        "Prove that a limit is unique. What comes first?",
        [
          "Suppose there are two limits, $L_1$ and $L_2$",
          "Close to $z_0$, $f$ is within $\\varepsilon/2$ of both",
          "By the triangle inequality $|L_1 - L_2| < \\varepsilon$",
          "$\\varepsilon$ can be any small number, so $L_1 = L_2$",
        ],
        "A distance that is smaller than every positive number can only be zero.",
      ),
      number(
        `In the disc $|z| \\le ${radius}$ we want $|z^2 - z_0^2| < ${epsilon}$. Which is the biggest $\\delta$ that the proof with two factors gives?`,
        epsilon / (2 * radius),
        "",
        `$|z + z_0| \\le ${2 * radius}$, so $|z^2 - z_0^2| \\le ${2 * radius}|z - z_0|$. Then $\\delta = ${epsilon}/${2 * radius} = ${tidy(epsilon / (2 * radius), 3)}$.`,
      ),
    ];
  },
  written: [
    (rand) => {
      const [name, first, second, one, two] = rand.of([
        ["\\dfrac{\\text{Im}\\,z}{z}", "0/x = 0", "y/(iy) = -i", "0", "$-i$"],
        ["\\dfrac{z + \\bar z}{z}", "2x/x = 2", "0/(iy) = 0", "2", "0"],
      ]);
      return {
        ask: `Prove that $\\displaystyle\\lim_{z \\to 0} ${name}$ does not exist.`,
        guide: [
          [1, "If the limit exists, it is the same along every path to zero"],
          [1, `Along the real axis $y = 0$, $z = x$: $${first}$`],
          [1, `Along the imaginary axis $x = 0$, $z = iy$: $${second}$`],
          [1, `The values ${one} and ${two} differ, so there is no limit`],
        ],
      };
    },
    () => ({
      ask: "Show that a function can’t have two different limits at the same point $z_0$.",
      guide: [
        [
          1,
          "Suppose both $L_1$ and $L_2$ are limits. Take any $\\varepsilon > 0$",
        ],
        [
          1,
          "There is a $\\delta$, so that $|f(z) - L_1| < \\varepsilon/2$ and $|f(z) - L_2| < \\varepsilon/2$ when $0 < |z - z_0| < \\delta$",
        ],
        [
          1,
          "$|L_1 - L_2| = |L_1 - f(z) + f(z) - L_2| \\le |L_1 - f(z)| + |f(z) - L_2| < \\varepsilon$",
        ],
        [
          1,
          "So $|L_1 - L_2|$ is smaller than every positive number: $L_1 = L_2$",
        ],
      ],
    }),
  ],
  past: {
    test: [
      "eaa4d822-587d-46e6-b8c6-a38d9970b610",
      "0a3f3bb6-8560-4962-83f5-70924a3fe867",
    ],
    final: [
      "63eb3597-9082-4b28-a856-fe6ea5f50ebe",
      "6ee7e3c5-a787-47a7-81b9-59c9a59ceb67",
      "190a4f03-5396-4a8c-b364-a9fa60782301",
      "a1d2aa42-1902-4142-aab7-9dc605d743a8",
      "773ca038-ef18-4238-889d-d9b6cf4998ec",
      "02d89b91-c946-41b8-ae9f-a66649869fd2",
    ],
  },
};
export default lesson;

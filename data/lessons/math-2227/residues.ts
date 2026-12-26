import { arrow, box, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { plane, region, tidy } from "./parts";

const small = plane({ zero: [340, 210], unit: 50 });
const circle = plane({
  zero: [300, 210],
  unit: 43,
  left: 260,
  right: 330,
  up: 205,
  down: 200,
});

const lesson: Lesson = {
  id: "residues",
  course: "Math 2227",
  title: "Residues and the residue theorem",
  topics: ["Residue", "Cauchy’s residue theorem"],
  asked:
    "In four of the five finals from 2019 to 2023, for 3 to 6 marks. Almost always it is e to the zt over a polynomial, around a circle.",
  recap: "write",
  stages: {
    terms: {
      label:
        "Four terms of a Laurent series, each integrated around the point a. Three of them give zero. One over z minus a gives two pi i.",
      draw: [
        [
          { x: 5, name: "(z − a)^{−2}", value: "0", part: "zero" },
          { x: 175, name: "(z − a)^{−1}", value: "2πi", part: "one" },
          { x: 345, name: "1", value: "0", part: "zero" },
          { x: 515, name: "z − a", value: "0", part: "zero" },
        ].map(({ x, name, value, part }) => {
          const look = {
            part,
            tone: part === "one" ? ("action" as const) : ("ink" as const),
          };
          return [
            box(x, 90, 160, 80, name, look),
            arrow(x + 80, 175, x + 80, 265, look),
            text(x + 80, 300, value, look),
          ];
        }),
        text(500, 225, "around a", { tone: "soft" }),
      ],
    },
    find: {
      head: ["Pole at $a$", "Residue"],
      rows: [
        ["Simple", "$\\lim\\limits_{z \\to a}\\,(z - a)f(z)$"],
        ["Simple, ${f = g/h}$", "$g(a)/h'(a)$"],
        [
          "Order $m$",
          "$\\dfrac{\\left[(z - a)^m f\\right]^{(m-1)}}{(m - 1)!}$",
        ],
      ],
    },
    double: {
      steps: [
        "At 0 the order is 2. Take $z^2$ away: $\\dfrac{e^{zt}}{z + 2}$",
        "Differentiate once: $\\dfrac{t\\,e^{zt}}{z + 2} - \\dfrac{e^{zt}}{(z + 2)^2}$",
        "Put in $z = 0$: $\\dfrac t2 - \\dfrac14$",
      ],
    },
    many: {
      label:
        "A large closed curve C with three poles inside. Each has its own small circle. A fourth pole lies outside.",
      draw: [
        region({ part: "edge", tone: "action" }),
        region({ part: "edge", moves: true }),
        text(590, 75, "C", { part: "edge", tone: "action" }),
        [
          [-2.2, 0.9],
          [0.3, -1.1],
          [2.2, 1.1],
        ].map(([x, y]) => [
          small.cross(x, y),
          small.circle(x, y, 0.8, { part: "rings", tone: "action" }),
        ]),
        small.cross(5.5, -2.4, { part: "out" }),
        text(...small.at(5.4, -3.3), "outside", { part: "out" }),
      ],
    },
    poles: {
      label:
        "The circle of radius four around zero. The poles zero, three i and minus three i are all inside.",
      draw: [
        circle.axes,
        circle.circle(0, 0, 4, { part: "circle", tone: "action" }),
        text(...circle.at(3.35, 3.2), "|z| = 4", {
          part: "circle",
          tone: "action",
          at: "start",
        }),
        circle.cross(0, 0, { part: "zero" }),
        text(...circle.at(0.5, -0.6), "0", { part: "zero" }),
        circle.cross(0, 3, { part: "pair" }),
        circle.cross(0, -3, { part: "pair" }),
        text(...circle.at(0.7, 2.9), "3i", { part: "pair" }),
        text(...circle.at(0.9, -2.9), "−3i", { part: "pair" }),
      ],
    },
    example: {
      steps: [
        "At 0: $\\dfrac{1}{0 + 9} = \\dfrac19$",
        "At $3i$: $\\dfrac{e^{3it}}{3i(3i + 3i)} = -\\dfrac{e^{3it}}{18}$",
        "At $-3i$: $-\\dfrac{e^{-3it}}{18}$",
        "Sum: $\\dfrac19 - \\dfrac{2\\cos 3t}{18} = \\dfrac{1 - \\cos 3t}{9}$",
      ],
    },
    write: {
      steps: [
        "Zeros of the bottom are the poles",
        "Draw $C$. Which poles are inside?",
        "Simple: $\\lim\\,(z - a)f$, or $g(a)/h'(a)$",
        "Order 2: $\\left[(z - a)^2 f\\right]'$ at $a$",
        "$\\oint_C f\\,dz = 2\\pi i \\sum \\text{Res}$, only inside",
        "$e^{i\\theta} \\pm e^{-i\\theta}$ is $2\\cos\\theta$ or $2i\\sin\\theta$",
      ],
    },
  },
  scenes: [
    {
      id: "one",
      title: "Only one term counts",
      lines: [
        {
          say: "Near a singular point a, write f as its Laurent series. Now walk around a, and integrate term by term.",
          text: "Near a singular point $a$, write $f$ as its Laurent series. Now walk around $a$, and integrate term by term.",
          cue: "terms",
          formula: "f = \\ldots + \\dfrac{a_{-1}}{z - a} + a_0 + \\ldots",
        },
        {
          say: "Every power comes back to where it began, so it gives zero. Only one over z minus a gives two pi i.",
          text: "Every power comes back to where it began, so it gives zero. Only $1/(z - a)$ gives $2\\pi i$.",
          cue: "terms:zero,one",
        },
        {
          say: "So of the whole series, just one number is left over. That is why it is called the residue.",
          cue: "terms:one",
          formula: "\\oint f\\,dz = 2\\pi i\\,a_{-1} = 2\\pi i\\,\\text{Res}",
        },
      ],
    },
    {
      id: "find",
      title: "Find a residue",
      lines: [
        {
          say: "You don't need the series for that. For a simple pole, multiply by z minus a, and then put in a.",
          text: "You don’t need the series for that. For a simple pole, multiply by $z - a$, and then put in $a$.",
          cue: "find:1",
        },
        {
          say: "If the pole is simple, and f is g over h, there is a faster way. Differentiate only the bottom, put in a, and divide.",
          text: "If the pole is simple, and $f$ is $g/h$, there is a faster way. Differentiate only the bottom, put in $a$, and divide.",
          cue: "find:2",
        },
        {
          say: "A pole of order m has the power m in the bottom. Take this power away, and differentiate m minus one times.",
          text: "A pole of order $m$ has the power $m$ in the bottom. Take this power away, and differentiate $m - 1$ times.",
          cue: "find:3",
        },
        {
          say: "Here zero is a double pole. So take z squared away, differentiate once, and only then put in zero.",
          text: "Here 0 is a double pole. So take $z^2$ away, differentiate once, and only then put in 0.",
          cue: "double:3",
          formula: "f = \\dfrac{e^{zt}}{z^2(z + 2)}",
        },
      ],
      stop: {
        question:
          "$f = \\dfrac{z}{(z - 1)(z + 2)}$. How big is the residue at $-2$?",
        choices: ["$\\dfrac13$", "$-\\dfrac23$", "$\\dfrac23$", "$-2$"],
        answer: 2,
        because:
          "Take $z + 2$ away, and put $-2$ into the rest: $\\dfrac{-2}{-2 - 1} = \\dfrac23$. At 1 it is $\\dfrac13$.",
      },
    },
    {
      id: "sum",
      title: "Add them up",
      lines: [
        {
          say: "Now take a big curve with several poles inside. Cut out each pole with a small circle. Between them, f is analytic.",
          text: "Now take a big curve with several poles inside. Cut out each pole with a small circle. Between them, $f$ is analytic.",
          cue: "many:edge,rings",
        },
        {
          say: "So the big integral is the sum of the small ones. That is the residue theorem.",
          cue: "many:rings,edge",
          formula: "\\oint_C f\\,dz = 2\\pi i \\sum \\text{Res}",
        },
        {
          say: "A pole outside the curve does not count at all.",
          cue: "many:out,edge",
        },
      ],
    },
    {
      id: "example",
      title: "The favourite question",
      lines: [
        {
          say: "Exams love this form: e to the z t, over a polynomial. Find where the bottom is zero, and look which poles are inside.",
          text: "Exams love this form: $e^{zt}$ over a polynomial. Find where the bottom is zero, and look which poles are inside.",
          cue: "poles",
          formula:
            "\\dfrac{1}{2\\pi i}\\oint_{|z| = 4} \\dfrac{e^{zt}}{z(z^2 + 9)}\\,dz",
        },
        {
          say: "Zero, three i and minus three i. All of them are inside, and all of them are simple.",
          text: "0, $3i$ and $-3i$. All of them are inside, and all of them are simple.",
          cue: "poles:zero,pair",
        },
        {
          say: "Zero gives one ninth. For three i, put three i into everything that is left.",
          text: "0 gives $1/9$. For $3i$, put $3i$ into everything that is left.",
          cue: "example:2",
        },
        {
          say: "The last one is its mirror image. Add the pair, and the two powers of e become a cosine.",
          text: "The last one is its mirror image. Add the pair, and the two powers of $e$ become a cosine.",
          cue: "example:4",
          formula: "e^{i\\theta} + e^{-i\\theta} = 2\\cos\\theta",
        },
        {
          say: "The result is real. If an i is left in yours, look for a wrong sign.",
          text: "The result is real. If an $i$ is left in yours, look for a wrong sign.",
          cue: "example:4",
        },
      ],
      stop: {
        question:
          "The same function, but around $|z| = 2$. What comes out of $\\dfrac{1}{2\\pi i}\\displaystyle\\oint f\\,dz$?",
        choices: [
          "$\\dfrac{1 - \\cos 3t}{9}$",
          "$\\dfrac19$",
          "0",
          "$-\\dfrac{\\cos 3t}{9}$",
        ],
        answer: 1,
        because:
          "$3i$ and $-3i$ have the distance 3 from zero, so they are outside now. Only the pole at 0 counts.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "First the poles, with their order.",
          cue: "write:1",
        },
        {
          say: "Then the curve, with the poles inside and outside.",
          cue: "write:2",
        },
        {
          say: "One line for each residue. For a double pole, don't forget the derivative.",
          cue: "write:4",
        },
        {
          say: "State the theorem, and add the residues.",
          cue: "write:5",
        },
        {
          say: "At the end, turn each pair of powers into a sine or a cosine.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const k = rand.of([2, 3, 4]);
    const [a, b, c] = rand.of([
      [1, 3, 5],
      [1, 5, 3],
      [2, 4, 6],
    ]);
    const d = rand.of([2, 4, 5]);
    const [p, q] = rand.of([
      [3, 2],
      [5, 2],
      [4, 1],
    ]);
    const [half, height] = rand.of([
      [1, 2],
      [2, 1],
      [1, 3],
    ]);
    const plus = 2 * half;
    const last = half * half + height * height;
    const pole = (sign: string) =>
      `-${half} ${sign} ${height === 1 ? "" : height}i`;
    return [
      number(
        `$f = \\dfrac{z + ${c}}{(z - ${a})(z - ${b})}$. How big is the residue at $z = ${b}$?`,
        (b + c) / (b - a),
        "",
        `Take $z - ${b}$ away, and put in ${b}: $\\dfrac{${b} + ${c}}{${b} - ${a}} = ${tidy((b + c) / (b - a))}$.`,
      ),
      number(
        `$f = \\dfrac{z^3}{(z - ${d})^2}$. How big is the residue at $z = ${d}$?`,
        3 * d * d,
        "",
        `The order is 2, so differentiate once: $3z^2$ at ${d} is ${3 * d * d}. Without the derivative you would get ${d ** 3}, which is wrong.`,
      ),
      choice(
        rand,
        `Where are the poles of $\\dfrac{1}{z^2 + ${plus}z + ${last}}$?`,
        [
          `$${pole("\\pm")}$`,
          `$${half} \\pm ${height === 1 ? "" : height}i$`,
          `$-${half} \\pm ${height}$`,
          `$\\pm ${height === 1 ? "" : height}i$`,
        ],
        `Solve the bottom: $z = \\dfrac{-${plus} \\pm \\sqrt{${plus * plus} - ${4 * last}}}{2} = ${pole("\\pm")}$.`,
      ),
      number(
        `$C$ is $|z| = 3$. How big is $\\displaystyle\\frac{1}{2\\pi i}\\oint_C \\frac{${p}z + ${q}}{z(z - 1)}\\,dz$?`,
        p,
        "",
        `Both poles are inside. At 0: $\\dfrac{${q}}{-1} = -${q}$. At 1: $\\dfrac{${p} + ${q}}{1} = ${p + q}$. The sum is ${p}.`,
      ),
      choice(
        rand,
        `$C$ goes around both poles. What is $\\displaystyle\\frac{1}{2\\pi i}\\oint_C \\frac{e^{zt}}{z^2 + ${k * k}}\\,dz$?`,
        [
          `$\\dfrac{\\sin ${k}t}{${k}}$`,
          `$\\cos ${k}t$`,
          `$\\dfrac{\\cos ${k}t}{${k}}$`,
          `$\\dfrac{\\sin ${k}t}{${2 * k}}$`,
        ],
        `The residues are $\\dfrac{e^{${k}it}}{${2 * k}i}$ and $-\\dfrac{e^{-${k}it}}{${2 * k}i}$. Their sum has $e^{${k}it} - e^{-${k}it} = 2i\\sin ${k}t$ on top.`,
      ),
      sort(
        rand,
        "Which order does the pole at $z = 0$ have?",
        {
          Simple: ["$\\dfrac{1}{z(z - 1)^2}$", "$\\dfrac{\\sin z}{z^2}$"],
          Double: ["$\\dfrac{\\cos z}{z^2}$", "$\\dfrac{e^{zt}}{z^2(z + 5)}$"],
        },
        "Look at the top too. $\\sin z$ is itself zero at 0, so it takes one power away. $\\cos z$ is 1 there.",
      ),
      order(
        rand,
        "Evaluate $\\displaystyle\\oint_C \\frac{e^{zt}}{z(z^2 + 4)}\\,dz$. What comes first?",
        [
          "Solve $z(z^2 + 4) = 0$",
          "Pick the poles inside $C$",
          "Find the residue at each of them",
          "Add them, and multiply by $2\\pi i$",
        ],
        "A residue of a pole outside would be work for nothing, so check the curve before you calculate.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "Define a pole. Find the residue at each pole of $f(z) = \\dfrac{z + 5}{z^3 + 2z^2 + 5z}$.",
      guide: [
        [
          1,
          "$a$ is a pole of order $m$ if the negative powers of the Laurent series at $a$ stop at $(z - a)^{-m}$",
        ],
        [
          1,
          "$z(z^2 + 2z + 5) = 0$ gives $z = 0$ and $z = -1 \\pm 2i$, all simple",
        ],
        [1, "At 0: $\\dfrac{5}{5} = 1$"],
        [
          2,
          "At $-1 + 2i$: $\\dfrac{4 + 2i}{(-1 + 2i)(4i)} = \\dfrac{4 + 2i}{-8 - 4i} = -\\dfrac12$",
        ],
        [1, "At $-1 - 2i$: also $-\\dfrac12$, the conjugate"],
      ],
    }),
    (rand) => {
      const k = rand.of([2, 3]);
      return {
        ask: `State the residue theorem. Evaluate $\\displaystyle\\frac{1}{2\\pi i}\\oint_C \\frac{e^{zt}}{z^2(z^2 + ${k * k})}\\,dz$, where $C$ is the circle $|z| = ${k + 1}$.`,
        guide: [
          [
            1,
            "$f$ is analytic inside and on $C$ except at some poles inside. Then $\\oint_C f\\,dz = 2\\pi i$ times the sum of the residues there",
          ],
          [
            1,
            `0 is a double pole, $\\pm ${k}i$ are simple. All are inside $|z| = ${k + 1}$`,
          ],
          [
            2,
            `At 0: $\\dfrac{d}{dz}\\dfrac{e^{zt}}{z^2 + ${k * k}}$ at $z = 0$ is $\\dfrac{t}{${k * k}}$`,
          ],
          [
            1,
            `At $${k}i$: $\\dfrac{e^{${k}it}}{(${k}i)^2(${2 * k}i)} = -\\dfrac{e^{${k}it}}{${2 * k ** 3}i}$. At $-${k}i$: $+\\dfrac{e^{-${k}it}}{${2 * k ** 3}i}$`,
          ],
          [1, `Sum: $\\dfrac{t}{${k * k}} - \\dfrac{\\sin ${k}t}{${k ** 3}}$`],
        ],
      };
    },
  ],
  past: {
    test: [],
    final: [
      "3098c502-e088-4a15-b39c-0b6435f28f60",
      "d0d9297a-4361-4fd8-867e-20605b792357",
      "63fafc49-e4da-47b7-82cb-e7c4e6087409",
      "70ff3775-05cb-40e0-b2a6-305901577daf",
      "7224fb6f-1907-4bb9-bcc6-90e49be09099",
    ],
  },
};
export default lesson;

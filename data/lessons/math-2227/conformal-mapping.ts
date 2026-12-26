import { arrow, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { hatch, plane, type Point } from "./parts";

const from = plane({
  zero: [40, 330],
  unit: 200,
  left: 30,
  right: 250,
  up: 250,
  down: 50,
});
const to = plane({
  zero: [510, 330],
  unit: 116,
  left: 160,
  right: 160,
  up: 300,
  down: 50,
  names: ["u", "v"],
});
/** Where z squared puts the point x + iy. */
const square = (x: number, y: number): Point => [x * x - y * y, 2 * x * y];

const disc = plane({
  zero: [150, 215],
  unit: 95,
  left: 140,
  right: 150,
  up: 185,
  down: 170,
});
const half = plane({
  zero: [510, 300],
  unit: 95,
  left: 150,
  right: 160,
  up: 270,
  down: 60,
  names: ["u", "v"],
});

const lesson: Lesson = {
  id: "conformal-mapping",
  course: "Math 2227",
  title: "Conformal mapping",
  topics: ["Conformal mapping"],
  asked:
    "In four of the five finals from 2019 to 2023, for 4 to 6 marks: a bilinear map, or a line under z squared. Class tests gave 9 and 10 marks for a square under such a map.",
  recap: "write",
  stages: {
    bend: {
      label:
        "On the left, a square with corners at zero, one, one plus i and i. On the right, its image under z squared. Its right and top edges have become two parabolas.",
      draw: [
        from.axes,
        to.axes,
        arrow(305, 200, 365, 200),
        text(335, 172, "z^2"),
        [0.25, 0.5, 0.75].map((c) => [
          from.line(c, 0, c, 1, { part: "grid", tone: "soft" }),
          from.line(0, c, 1, c, { part: "grid", tone: "soft" }),
          to.trace((t) => square(c, t), 0, 1, { part: "grid", tone: "soft" }),
          to.trace((t) => square(t, c), 0, 1, { part: "grid", tone: "soft" }),
        ]),
        from.line(1, 0, 1, 1, { part: "right", tone: "action" }),
        to.trace((t) => square(1, t), 0, 1, { part: "right", tone: "action" }),
        text(...from.at(1.13, 0.5), "A", { part: "right", tone: "action" }),
        text(...to.at(1, 1.05), "A", { part: "right", tone: "action" }),
        from.line(0, 1, 1, 1, { part: "top", tone: "action" }),
        to.trace((t) => square(t, 1), 0, 1, { part: "top", tone: "action" }),
        text(...from.at(0.5, 1.13), "B", { part: "top", tone: "action" }),
        text(...to.at(-1, 1.05), "B", { part: "top", tone: "action" }),
        from.line(0, 0, 1, 0, { part: "axes", tone: "action" }),
        from.line(0, 0, 0, 1, { part: "axes", tone: "action" }),
        to.line(-1, 0, 1, 0, { part: "axes", tone: "action" }),
        text(...from.at(1, -0.15), "1"),
        text(...to.at(1, -0.24), "1"),
        text(...to.at(-1, -0.24), "−1"),
        from.dot(0.5, 0.5, { part: "test", only: true }),
        to.dot(0, 0.5, { part: "test", only: true }),
        from.dot(0, 0, { part: "zero" }),
        to.dot(0, 0, { part: "zero" }),
      ],
    },
    edges: {
      head: ["Edge", "Its image"],
      rows: [
        ["A: $x = 1$", "$u = 1 - \\dfrac{v^2}{4}$"],
        ["B: $y = 1$", "$u = \\dfrac{v^2}{4} - 1$"],
        ["$y = 0$", "$v = 0$, $u$ from 0 to 1"],
        ["$x = 0$", "$v = 0$, $u$ from 0 to −1"],
      ],
    },
    disc: {
      label:
        "The inside of the unit circle goes to the upper half plane. One goes to zero, zero goes to i, and minus one goes to infinity.",
      draw: [
        hatch(
          (x, y) =>
            Math.hypot(x - 150, y - 215) < 92 &&
            Math.hypot(x - 128, y - 192) > 20,
          { tone: "soft", part: "area" },
        ),
        disc.axes,
        disc.circle(0, 0, 1, { tone: "action" }),
        disc.dot(1, 0, { part: "one" }),
        text(...disc.at(1.2, 0.27), "1", { part: "one" }),
        disc.dot(-1, 0, { part: "minus" }),
        text(...disc.at(-1.25, 0.27), "−1", { part: "minus" }),
        disc.dot(0, 0, { part: "zero" }),
        text(...disc.at(-0.23, 0.24), "0", { part: "zero" }),
        arrow(308, 90, 368, 90),
        text(338, 60, "w"),
        hatch(
          (x, y) => y < 297 && Math.hypot(x - 486, y - 196) > 22,
          { tone: "soft", part: "area" },
          [365, 70, 655, 300],
          30,
        ),
        half.axes,
        half.line(-1.5, 0, 1.5, 0, { tone: "action" }),
        half.dot(0, 0, { part: "one" }),
        text(...half.at(-0.25, -0.3), "0", { part: "one" }),
        half.dot(0, 1, { part: "zero" }),
        text(...half.at(-0.25, 1.1), "i", { part: "zero" }),
        text(...half.at(0.95, 2.72), "to ∞", { part: "minus" }),
      ],
    },
    three: {
      steps: [
        "Wanted: $1 \\to 0$, $\\;-1 \\to \\infty$, $\\;0 \\to i$",
        "$1 \\to 0$: the top is $z - 1$",
        "$-1 \\to \\infty$: the bottom is $z + 1$",
        "$w = k\\,\\dfrac{z - 1}{z + 1}$",
        "$0 \\to i$: $\\;-k = i$, so $k = -i$",
        "$w = i\\,\\dfrac{1 - z}{1 + z}$",
      ],
    },
    ratio: {
      steps: [
        "$\\dfrac{(w - w_1)(w_2 - w_3)}{(w - w_3)(w_2 - w_1)}$ for the images",
        "The same with $z$ for the points",
        "Set both equal, and solve for $w$",
        "Check one of the three pairs",
      ],
    },
    write: {
      steps: [
        "Conformal: keeps angles. $f$ analytic, $f' \\ne 0$",
        "Write down $u$ and $v$",
        "Put in each edge, then remove $x$ or $y$",
        "Draw both planes, test one point",
        "Bilinear: 0 gives the top, $\\infty$ the bottom, the third pair $k$",
        "Without 0 and $\\infty$: equal cross ratios",
      ],
    },
  },
  scenes: [
    {
      id: "bend",
      title: "A map that bends",
      lines: [
        {
          say: "A transformation takes each point z of one plane, to a point w of another. So a whole figure gets a new shape.",
          text: "A transformation takes each point $z$ of one plane, to a point $w$ of another. So a whole figure gets a new shape.",
          cue: "bend:axes,right,top",
          formula: "w = f(z)",
        },
        {
          say: "Here z squared bends a square. Straight lines become curves. But look at the grid: they still cross at right angles.",
          text: "Here $z^2$ bends a square. Straight lines become curves. But look at the grid: they still cross at right angles.",
          cue: "bend:grid",
          formula: "w = z^2",
        },
        {
          say: "A map that keeps the angles between curves, in size and in direction, is called conformal.",
          text: "A map that keeps the angles between curves, in size and in direction, is called **conformal**.",
          cue: "bend:grid",
        },
        {
          say: "Every analytic function does this where its derivative is not zero. For z squared only zero is an exception. The right angle there is opened to a straight line.",
          text: "Every analytic function does this where $f' \\ne 0$. For $z^2$ only 0 is an exception. The right angle there is opened to a straight line.",
          cue: "bend:zero,axes",
          formula: "f'(z_0) \\ne 0",
        },
      ],
      stop: {
        question: "At which point is $w = z^2 - 6z$ not conformal?",
        choices: ["$z = 0$", "$z = 6$", "$z = 3$", "$z = -3$"],
        answer: 2,
        because:
          "$f' = 2z - 6$ is zero at $z = 3$. At 0 and 6 the function itself is zero, but that does not matter.",
      },
    },
    {
      id: "edges",
      title: "Follow the edges",
      lines: [
        {
          say: "To find the new region, follow the edges, one by one. You need u and v for that.",
          text: "To find the new region, follow the edges, one by one. You need $u$ and $v$ for that.",
          cue: "bend:right,top,axes",
          formula: "u = x^2 - y^2 \\qquad v = 2xy",
        },
        {
          say: "On edge A, x is one. Put that in, and only y is left in u and v.",
          text: "On edge A, $x = 1$. Put that in, and only $y$ is left in $u$ and $v$.",
          cue: "bend:right",
          formula: "u = 1 - y^2 \\qquad v = 2y",
        },
        {
          say: "Then get rid of y. You find a parabola that opens to the left.",
          text: "Then get rid of $y$. You find a parabola that opens to the left.",
          cue: "edges:1",
          formula: "u = 1 - \\left(\\dfrac v2\\right)^2",
        },
        {
          say: "Edge B gives the other parabola. The two edges on the axes stay straight.",
          cue: "edges:4",
          formula: "u = \\left(\\dfrac v2\\right)^2 - 1",
        },
        {
          say: "Is the new region inside or outside? Test one point from the middle of the square. It lands inside.",
          cue: "bend:test,right,top,axes",
          formula: "\\left(\\dfrac{1 + i}{2}\\right)^2 = \\dfrac i2",
        },
        {
          say: "If the map adds one, shift the picture by one. If the square lies all around zero, the lower half fills up in the same way.",
          cue: "bend:right,top,axes",
          formula: "w = z^2 + 1",
        },
      ],
      stop: {
        question: "What does $w = z^2$ make of the line $x = 2$?",
        choices: [
          "$u = 4 - \\dfrac{v^2}{16}$",
          "$u = 4 + \\dfrac{v^2}{16}$",
          "$u = 4$",
          "$u = \\dfrac{v^2}{16} - 4$",
        ],
        answer: 0,
        because:
          "$u = 4 - y^2$ and $v = 4y$. With $y = v/4$ you get $u = 4 - v^2/16$. The line $y = 2$ would give the last one.",
      },
    },
    {
      id: "bilinear",
      title: "Three points decide",
      lines: [
        {
          say: "The bilinear map is a fraction with z above and below. It turns circles and lines into circles and lines.",
          text: "The bilinear map is a fraction with $z$ above and below. It turns circles and lines into circles and lines.",
          cue: "disc",
          formula: "w = \\dfrac{az + b}{cz + d}, \\quad ad - bc \\ne 0",
        },
        {
          say: "Three points and their images fix it. Here, one goes to zero, minus one goes to infinity, and zero goes to i.",
          text: "Three points and their images fix it. Here, 1 goes to 0, −1 goes to infinity, and 0 goes to $i$.",
          cue: "disc:one,minus,zero",
        },
        {
          say: "Look for zero and infinity first. The image zero gives you the top of the fraction. The image infinity gives you the bottom.",
          cue: "three:4",
        },
        {
          say: "The third pair gives the number k in front.",
          text: "The third pair gives the number $k$ in front.",
          cue: "three:6",
        },
        {
          say: "Without zero and infinity, use the cross ratio. It is the same for the three points and z, as for their images and w.",
          text: "Without 0 and infinity, use the cross ratio. It is the same for the three points and $z$, as for their images and $w$.",
          cue: "ratio:4",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Say what conformal means: angles stay, in size and in direction.",
          cue: "write:1",
        },
        {
          say: "For a region, write u and v, and put in one edge after the other.",
          text: "For a region, write $u$ and $v$, and put in one edge after the other.",
          cue: "write:3",
        },
        {
          say: "Draw both planes, with letters at the corners. The picture earns marks.",
          cue: "write:4",
        },
        {
          say: "For a bilinear map, look for zero and infinity among the images. If there are none, use the cross ratio.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const k = rand.of([1, 3, 4, 5]);
    const [p, q, c] = rand.of([
      [2, 4, 3],
      [1, 3, 2],
      [4, 2, 6],
      [3, 6, 5],
    ]);
    const n = rand.of([2, 3, 4]);
    const angle = rand.of([20, 30, 40]);
    const side = rand.of([1, 3, 4]);
    const wide = side === 1 ? "4" : String(4 * side * side);
    const sum = rand.of([2, 3, 4]);
    return [
      number(
        `At which point $z$ is $w = z^2 - ${2 * k}z + 1$ not conformal?`,
        k,
        "",
        `$f' = 2z - ${2 * k}$, and that is zero at $z = ${k}$. Everywhere else the angles stay.`,
      ),
      number(
        `Two rays start at 0, with an angle of ${angle}° between them. How big is the angle between their images under $w = z^${n}$?`,
        n * angle,
        "°",
        `At 0 the map $z^${n}$ multiplies every angle by ${n}. So it becomes ${n * angle}°. The map is not conformal there.`,
      ),
      choice(
        rand,
        `What does $w = z^2$ make of the line $y = ${side}$?`,
        [
          `$u = \\dfrac{v^2}{${wide}} - ${side * side}$`,
          `$u = ${side * side} - \\dfrac{v^2}{${wide}}$`,
          `$u = \\dfrac{v^2}{${wide}} + ${side * side}$`,
          `$v = ${2 * side}$`,
        ],
        `$u = x^2 - ${side * side}$ and $v = ${2 * side}x$. Put $x = v/${2 * side}$ into $u$. The line $x = ${side}$ would open to the other side.`,
      ),
      number(
        `$w = k\\,\\dfrac{z - ${p}}{z - ${q}}$ has to take 0 to ${c}. How big is $k$?`,
        (c * q) / p,
        "",
        `At $z = 0$: $k \\cdot \\dfrac{-${p}}{-${q}} = ${c}$. So $k = ${c} \\times \\dfrac{${q}}{${p}} = ${(c * q) / p}$.`,
      ),
      sort(
        rand,
        "What does each map do with a figure?",
        {
          Shift: ["$w = z + 4 - i$", "$w = z - 3i$"],
          Turn: ["$w = iz$", "$w = e^{i\\pi/4}z$"],
          Stretch: ["$w = 3z$", "$w = z/2$"],
        },
        "To add a number is to shift. To multiply is to turn by its angle, and to stretch by its length. $i$ has length 1, so it only turns.",
      ),
      order(
        rand,
        "Find the image of a square under $w = z^2$. What comes first?",
        [
          "Write $u$ and $v$ with $x$ and $y$",
          "Put one edge in, such as $x = 1$",
          "Remove the letter that is left",
          "Draw all four images, and test a point",
        ],
        "The four edges give the border. The test point tells you which side of it is the region.",
      ),
      choice(
        rand,
        `What does $w = z^2$ make of the slanted line $x + y = ${sum}$?`,
        [
          `$v = \\dfrac{${sum ** 4} - u^2}{${2 * sum * sum}}$`,
          `$v = \\dfrac{u^2 - ${sum ** 4}}{${2 * sum * sum}}$`,
          `$u + v = ${sum * sum}$`,
          `$u = ${sum * sum} - \\dfrac{v^2}{${4 * sum * sum}}$`,
        ],
        `Put $y = ${sum} - x$ into both: $u = ${2 * sum}x - ${sum * sum}$ and $v = 2x(${sum} - x)$. Then remove $x = \\dfrac{u + ${sum * sum}}{${2 * sum}}$. It is a parabola again.`,
      ),
    ];
  },
  written: [
    (rand) => {
      const a = rand.of([2, 3]);
      return {
        ask: `What is a conformal map? Find the region of the $w$ plane into which $w = z^2$ maps the square with the corners 0, ${a}, $${a} + ${a}i$ and $${a}i$. Draw both.`,
        guide: [
          [1, "It keeps the angle between two curves in size and direction"],
          [1, "$u = x^2 - y^2$, $v = 2xy$"],
          [
            2,
            `$x = ${a}$: $u = ${a * a} - \\dfrac{v^2}{${4 * a * a}}$. $\\;y = ${a}$: $u = \\dfrac{v^2}{${4 * a * a}} - ${a * a}$`,
          ],
          [
            1,
            `$y = 0$: $v = 0$ from 0 to ${a * a}. $\\;x = 0$: $v = 0$ from 0 to −${a * a}`,
          ],
          [
            1,
            `Both planes. The region lies above the $u$ axis, below the two parabolas, which meet at $${2 * a * a}i$`,
          ],
        ],
        figure: {
          label:
            "A square in the z plane, and its image between two parabolas in the w plane.",
          draw: [
            from.axes,
            to.axes,
            arrow(305, 200, 365, 200),
            text(335, 172, "z^2"),
            from.line(1, 0, 1, 1, { tone: "action" }),
            from.line(0, 1, 1, 1, { tone: "action" }),
            to.trace((t) => square(1, t), 0, 1, { tone: "action" }),
            to.trace((t) => square(t, 1), 0, 1, { tone: "action" }),
            text(...from.at(1, -0.15), String(a)),
            text(...to.at(1, -0.24), String(a * a)),
            text(...to.at(-1, -0.24), `−${a * a}`),
          ],
        },
      };
    },
    () => ({
      ask: "Find the bilinear transformation that maps $z = 2, 0, 2i$ into $w = 0, i, 1$.",
      guide: [
        [1, "$2 \\to 0$, so the top is $z - 2$: $w = \\dfrac{z - 2}{cz + d}$"],
        [1, "$0 \\to i$: $\\dfrac{-2}{d} = i$, so $d = 2i$"],
        [2, "$2i \\to 1$: $2i - 2 = 2ic + 2i$, so $c = -\\dfrac{2}{2i} = i$"],
        [1, "$w = \\dfrac{z - 2}{i(z + 2)} = -i\\,\\dfrac{z - 2}{z + 2}$"],
        [1, "Check: $z = 0$ gives $-i \\cdot (-1) = i$"],
      ],
    }),
  ],
  past: {
    test: [
      "0c7596f9-0d37-4b3a-b899-1078ea551ae4",
      "cc21c48b-f863-4039-a85c-b04c80135af2",
    ],
    final: [
      "aa84d669-4816-4008-ba46-0bbc7a7d05ac",
      "cf6ce7cc-7b52-4dd0-98a7-4dbac5151d4f",
      "b3f69ba6-779e-4c6a-8944-7c0927535292",
    ],
  },
};
export default lesson;

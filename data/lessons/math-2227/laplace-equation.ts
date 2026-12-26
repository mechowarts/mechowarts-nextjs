import {
  arrow,
  circle,
  dot,
  graph,
  line,
  path,
  text,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { hatch, tidy } from "./parts";

const PI = Math.PI;
/** A square plate with a hot top of 100, at the share `s` of its height. */
const slice = (s: number) => (x: number) => {
  let sum = 0;
  for (let n = 1; n < 40; n += 2)
    sum += (Math.sin(n * x) * Math.sinh(n * PI * s)) / Math.sinh(n * PI) / n;
  return (400 / PI) * sum;
};

const lesson: Lesson = {
  id: "laplace-equation",
  course: "Math 2227",
  title: "Laplace's equation on a plate",
  topics: ["Laplace equations"],
  asked:
    "In the finals of 2020 to 2023, for 5 or 6 marks, and in the class tests of 2022 and 2023. You separate the equation, and find the solution from the given edges.",
  recap: "write",
  stages: {
    plate: {
      label:
        "A plate with four edges. The left, the right and the bottom edge are kept at zero, and the top at a hundred degrees. How warm is a point inside?",
      draw: [
        line(190, 90, 190, 310, { part: "left", tone: "action" }),
        text(110, 200, "u = 0", { part: "left", tone: "action" }),
        line(490, 90, 490, 310, { part: "right", tone: "action" }),
        text(565, 200, "u = 0", { part: "right", tone: "action" }),
        line(190, 310, 490, 310, { part: "bottom", tone: "action" }),
        text(340, 342, "u = 0", { part: "bottom", tone: "action" }),
        line(190, 90, 490, 90, { part: "top", tone: "action" }),
        text(340, 62, "u = 100", { part: "top", tone: "action" }),
        text(190, 342, "0"),
        text(490, 342, "π"),
        text(530, 90, "h"),
        arrow(400, 385, 500, 385),
        text(530, 385, "x"),
        arrow(110, 150, 110, 70),
        text(80, 75, "y"),
        dot(340, 200, { part: "point" }),
        text(340, 235, "u(x, y) = ?", { part: "point" }),
      ],
    },
    split: {
      steps: [
        "Try ${u = X(x)\\,Y(y)}$",
        "Put it in: ${X''Y + XY'' = 0}$",
        "Divide by $XY$: ${\\dfrac{X''}{X} = -\\dfrac{Y''}{Y}}$",
        "Both sides are the same constant: ${-\\lambda^2}$",
        "${X = A\\cos\\lambda x + B\\sin\\lambda x}$",
        "${Y = C\\cosh\\lambda y + D\\sinh\\lambda y}$",
      ],
    },
    slices: {
      label:
        "The temperature from left to right, at three heights. At the top it is a flat hundred. A little lower the corners are round, and half way down it is a low smooth arch.",
      draw: [
        graph({
          at: [70, 40, 540, 310],
          x: [0, PI],
          y: [0, 125],
          xMarks: [[PI, "π"]],
          yMarks: [[100, "100"]],
          curves: [
            { f: () => 100, from: 0, to: PI, part: "top" },
            { f: slice(0.8), part: "lower", tone: "action" },
            { f: slice(0.5), part: "half", tone: "action" },
          ],
        }),
        text(340, 72, "the top", { part: "top" }),
        text(340, 158, "a little lower", { part: "lower", tone: "action" }),
        text(340, 318, "half way", { part: "half", tone: "action" }),
      ],
    },
    shapes: {
      label:
        "On the left, a strip that goes up without an end. On the right, a round plate with the centre marked.",
      draw: [
        path("M80 60V330H260V60", { part: "strip" }),
        hatch(
          (x, y) => x > 80 && x < 260 && y < 330 && y > 60,
          { part: "strip", tone: "soft" },
          [80, 60, 260, 330],
        ),
        arrow(170, 60, 170, 15, { part: "strip" }),
        text(215, 28, "∞", { part: "strip" }),
        text(170, 372, "strip", { part: "strip" }),
        circle(490, 195, 130, [], { part: "round" }),
        dot(490, 195, { part: "round", tone: "action" }),
        line(490, 195, 595, 119, { part: "round" }),
        text(525, 135, "r", { part: "round" }),
        text(490, 372, "round plate", { part: "round" }),
      ],
    },
    round: {
      steps: [
        "${u_{rr} + \\dfrac1r u_r + \\dfrac{1}{r^2}u_{\\theta\\theta} = 0}$",
        "${u = R(r)\\,\\Theta(\\theta)}$, constant $n^2$",
        "${\\Theta = A\\cos n\\theta + B\\sin n\\theta}$",
        "${R = Cr^n + Dr^{-n}}$",
        "$D = 0$, or the centre is infinitely hot",
        "The edge gives $A$ and $B$: Fourier",
      ],
    },
    write: {
      steps: [
        "Sketch the plate, write $u$ on each edge",
        "${u = XY}$, then ${\\dfrac{X''}{X} = -\\dfrac{Y''}{Y} = -\\lambda^2}$",
        "Two zero edges: ${\\lambda = n}$, or $n\\pi/l$",
        "The third edge removes one part of $Y$",
        "Add up all $n$, put in the last edge",
        "Half range sine series: $b_n$",
      ],
    },
  },
  scenes: [
    {
      id: "plate",
      title: "Four edges and a question",
      lines: [
        {
          say: "Three edges of a metal plate lie in ice. The top is kept at a hundred degrees. How warm is a point inside?",
          text: "Three edges of a metal plate lie in ice. The top is kept at 100 °C. How warm is a point inside?",
          cue: "plate:left,right,bottom,top,point",
        },
        {
          say: "After a long time, nothing changes any more. Then every point is just as warm as the mean of the points around it.",
          cue: "plate:point",
        },
        {
          say: "Laplace's equation says exactly this. If u bends up along x, it bends down along y.",
          text: "Laplace's equation says exactly this. If $u$ bends up along $x$, it bends down along $y$.",
          cue: "plate:point",
          formula:
            "\\dfrac{\\partial^2 u}{\\partial x^2} + \\dfrac{\\partial^2 u}{\\partial y^2} = 0",
        },
      ],
    },
    {
      id: "split",
      title: "Separate x from y",
      lines: [
        {
          say: "Try a product, one function of x times one function of y. Then divide by both.",
          text: "Try a product, one function of $x$ times one function of $y$. Then divide by both.",
          cue: "split:3",
        },
        {
          say: "Now the left side knows only x, and the right side knows only y. They can be equal only if both are constant.",
          text: "Now the left side knows only $x$, and the right side knows only $y$. They can be equal only if both are constant.",
          cue: "split:4",
        },
        {
          say: "Why minus lambda squared? X has to be zero at two edges. A sine can do that. A power of e cannot.",
          text: "Why $-\\lambda^2$? $X$ has to be zero at two edges. A sine can do that. A power of $e$ cannot.",
          cue: "split:5",
        },
        {
          say: "Then y gets the other sign, and so it gets the hyperbolic functions, cosh and sinh.",
          text: "Then $y$ gets the other sign, and so it gets the hyperbolic functions, cosh and sinh.",
          cue: "split:6",
        },
      ],
      stop: {
        question:
          "On another plate, the top and the bottom are at $u = 0$, and only the left edge is hot. Which function should get the sines?",
        choices: [
          "$X$, as before",
          "$Y$, because it is zero at two edges",
          "Both of them",
          "None of them",
        ],
        answer: 1,
        because:
          "The direction with two zero edges gets the sines. Here that is $y$. So take the constant so that $Y'' = -\\lambda^2 Y$.",
      },
    },
    {
      id: "edges",
      title: "One edge after the other",
      lines: [
        {
          say: "Now use the edges, one by one. The left edge is zero, so the cosine goes out.",
          cue: "plate:left",
          formula: "x = 0: \\quad X = \\sin\\lambda x",
        },
        {
          say: "The right edge is zero, so sine lambda pi must be zero. That fixes lambda: it is a whole number n.",
          text: "The right edge is zero, so $\\sin\\lambda\\pi = 0$. That fixes $\\lambda$: it is a whole number $n$.",
          cue: "plate:right",
          formula: "x = \\pi: \\quad \\lambda = n",
        },
        {
          say: "The bottom is zero, so cosh goes out, and only sinh is left.",
          cue: "plate:bottom",
          formula: "y = 0: \\quad Y = \\sinh ny",
        },
        {
          say: "Every n is allowed, so add them all up. The numbers c n are still free.",
          text: "Every $n$ is allowed, so add them all up. The numbers $c_n$ are still free.",
          cue: "plate:point",
          formula: "u = \\sum c_n\\sin nx\\,\\sinh ny",
        },
        {
          say: "The top decides. There you need a half range sine series for one hundred.",
          text: "The top decides. There you need a half range sine series for 100.",
          cue: "plate:top",
          formula: "100 = \\sum c_n\\sinh nh\\,\\sin nx",
        },
        {
          say: "Only odd n stay. Each wave is divided by its own sinh, so that it fits at the top.",
          text: "Only odd $n$ stay. Each wave is divided by its own sinh, so that it fits at the top.",
          cue: "slices:top",
          formula:
            "u = \\sum_{n\\ \\text{odd}} \\dfrac{400}{n\\pi}\\,\\dfrac{\\sinh ny}{\\sinh nh}\\,\\sin nx",
        },
        {
          say: "Go down from the top, and the fast waves die first. So the temperature gets smooth.",
          cue: "slices:lower,half",
        },
      ],
      stop: {
        question:
          "The top is not at 100, but has $u(x, h) = 5\\sin 3x$. How many terms has the solution?",
        choices: [
          "All odd $n$",
          "One, with $n = 3$",
          "Three, with $n = 1, 2, 3$",
          "Five",
        ],
        answer: 1,
        because:
          "Compare both sides: only $\\sin 3x$ is needed. So $u = 5\\,\\dfrac{\\sinh 3y}{\\sinh 3h}\\sin 3x$. No integral at all.",
      },
    },
    {
      id: "shapes",
      title: "A strip and a round plate",
      lines: [
        {
          say: "If the strip has no top, u must stay finite far up. So only the falling power of e is left.",
          text: "If the strip has no top, $u$ must stay finite far up. So only the falling power of $e$ is left.",
          cue: "shapes:strip",
          formula: "u = \\sum b_n\\,e^{-ny}\\sin nx",
        },
        {
          say: "A round plate needs r and theta. The equation looks different, but the way is the same.",
          text: "A round plate needs $r$ and $\\theta$. The equation looks different, but the way is the same.",
          cue: "shapes:round",
          formula: "u = \\sum r^n(A_n\\cos n\\theta + B_n\\sin n\\theta)",
        },
        {
          say: "Here the centre is your hidden edge. One over r to the n would be endless there, so it goes out.",
          text: "Here the centre is your hidden edge. $r^{-n}$ would be endless there, so it goes out.",
          cue: "round:6",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Sketch the plate, and write the value on each edge.",
          cue: "write:1",
        },
        {
          say: "Separate, and say why the constant is negative.",
          cue: "write:2",
        },
        {
          say: "Use the three zero edges first. Show what each of them takes away.",
          cue: "write:4",
        },
        {
          say: "Then add up all n, and let the last edge give you the numbers, with a Fourier series.",
          text: "Then add up all $n$, and let the last edge give you the numbers, with a Fourier series.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const hot = rand.of([20, 50, 80]);
    const n = rand.of([1, 3, 5]);
    const width = rand.of([2, 3, 5]);
    const m = rand.of([1, 2, 3]);
    const k = rand.of([2, 3]);
    const y = rand.of([0.25, 0.5]);
    const strip = 40 * Math.exp(-k * y);
    return [
      choice(
        rand,
        "$u = 0$ at $x = 0$ and at $x = \\pi$. Which equation for $X$ can give more than zero everywhere?",
        [
          "$X'' = -\\lambda^2 X$",
          "$X'' = \\lambda^2 X$",
          "$X'' = 0$",
          "$X' = -\\lambda X$",
        ],
        "The others give powers of $e$ or a straight line. These cannot be zero at two places, unless they are zero everywhere. Sines can.",
      ),
      number(
        `A plate has $u = 0$ at $x = 0$ and $x = ${width}$. How big is $\\lambda$ for $n = ${m}$? Give a decimal number.`,
        (m * PI) / width,
        "",
        `$\\sin ${width}\\lambda = 0$ gives $\\lambda = \\dfrac{n\\pi}{${width}} = ${tidy((m * PI) / width, 3)}$.`,
      ),
      number(
        `The top of a plate, $0 < x < \\pi$, is kept at ${hot} °C. The solution has $c_n \\sinh nh = b_n$. How big is $b_${n}$? Give a decimal number.`,
        (4 * hot) / (n * PI),
        "°C",
        `$b_n = \\dfrac2\\pi\\displaystyle\\int_0^{\\pi} ${hot}\\sin nx\\,dx = \\dfrac{${4 * hot}}{n\\pi}$ for odd $n$. So $b_${n} = ${tidy((4 * hot) / (n * PI), 1)}$ °C.`,
      ),
      sort(
        rand,
        "The solution must be finite everywhere. What may stay?",
        {
          Stays: [
            "$e^{-ny}$ on a strip without a top",
            "$r^n$ on a round plate",
          ],
          "Goes out": [
            "$e^{ny}$ on a strip without a top",
            "$r^{-n}$ on a round plate",
            "$\\ln r$ on a round plate",
          ],
        },
        "Far up, $e^{ny}$ grows without end. At the centre, $r^{-n}$ and $\\ln r$ do.",
      ),
      number(
        `A strip $0 < x < \\pi$, $y > 0$ has cold sides and $u(x, 0) = 40\\sin ${k}x$. How high is this wave at $y = ${y}$?`,
        strip,
        "",
        `$u = 40\\,e^{-${k}y}\\sin ${k}x$, so the height is $40\\,e^{-${k * y}} = ${tidy(strip, 1)}$.`,
      ),
      order(
        rand,
        "Find the temperature of a plate with one hot edge. What comes first?",
        [
          "Separate: $u = XY$",
          "Choose $-\\lambda^2$, so that $X$ is a sine",
          "Use the three zero edges",
          "Add up the solutions for all $n$",
          "Use the hot edge for the Fourier numbers",
        ],
        "The zero edges work for each $n$ alone. The hot edge needs the whole sum, so it comes last.",
      ),
      choice(
        rand,
        "A half round plate has $u = 0$ on its straight edge, so at $\\theta = 0$ and at $\\theta = \\pi$. Which terms stay?",
        [
          "$r^n\\sin n\\theta$",
          "$r^n\\cos n\\theta$",
          "$r^{-n}\\sin n\\theta$",
          "$e^{-n\\theta}\\sin nr$",
        ],
        "The centre has to stay finite, so $r^{-n}$ goes out. Of sine and cosine, only $\\sin n\\theta$ is zero at both angles. The round edge then gives the numbers.",
      ),
    ];
  },
  written: [
    (rand) => {
      const hot = rand.of([50, 25, 60]);
      const width = rand.of([2, 4]);
      const lam = `\\dfrac{n\\pi}{${width}}`;
      return {
        ask: `A thin plate covers $0 < x < ${width}$, $0 < y < 1$. The edges $x = 0$, $x = ${width}$ and $y = 0$ are kept at 0 °C, and $y = 1$ at ${hot} °C. Find the steady temperature $u(x, y)$.`,
        guide: [
          [
            1,
            "$u_{xx} + u_{yy} = 0$ with $u = XY$: $\\dfrac{X''}{X} = -\\dfrac{Y''}{Y} = -\\lambda^2$",
          ],
          [
            1,
            "$X = A\\cos\\lambda x + B\\sin\\lambda x$, $Y = C\\cosh\\lambda y + D\\sinh\\lambda y$",
          ],
          [
            1,
            `$x = 0$ gives $A = 0$, and $x = ${width}$ gives $\\lambda = ${lam}$`,
          ],
          [
            1,
            `$y = 0$ gives $C = 0$, so $u = \\sum c_n\\sin\\dfrac{n\\pi x}{${width}}\\sinh\\dfrac{n\\pi y}{${width}}$`,
          ],
          [
            1,
            `$y = 1$: $c_n\\sinh${lam} = \\dfrac{2}{${width}}\\displaystyle\\int_0^{${width}} ${hot}\\sin\\dfrac{n\\pi x}{${width}}\\,dx = \\dfrac{${2 * hot}(1 - \\cos n\\pi)}{n\\pi}$`,
          ],
          [
            1,
            `$u = \\displaystyle\\sum_{n\\ \\text{odd}} \\dfrac{${4 * hot}}{n\\pi}\\,\\dfrac{\\sinh(n\\pi y/${width})}{\\sinh(n\\pi/${width})}\\sin\\dfrac{n\\pi x}{${width}}$`,
          ],
        ],
      };
    },
    (rand) => {
      const a = rand.of([2, 3]);
      const mean = rand.of([10, 15, 20]);
      const swing = rand.of([4, 6, 8]);
      const n = rand.of([2, 3]);
      return {
        ask: `Write Laplace's equation in polar coordinates and separate it. Then find the steady temperature of a round plate with the radius ${a}, if its edge has $u(${a}, \\theta) = ${mean} + ${swing}\\cos ${n}\\theta$.`,
        guide: [
          [
            1,
            "$u_{rr} + \\dfrac1r u_r + \\dfrac{1}{r^2}u_{\\theta\\theta} = 0$, with $u = R(r)\\Theta(\\theta)$",
          ],
          [
            1,
            "$\\dfrac{r^2R'' + rR'}{R} = -\\dfrac{\\Theta''}{\\Theta} = n^2$, with $n$ whole, because $\\Theta$ repeats after $2\\pi$",
          ],
          [
            1,
            "$\\Theta = A\\cos n\\theta + B\\sin n\\theta$ and $R = Cr^n + Dr^{-n}$",
          ],
          [1, "Finite at the centre: $D = 0$, and no $\\ln r$ for $n = 0$"],
          [
            1,
            `Compare at $r = ${a}$: only the constant and $n = ${n}$ are needed`,
          ],
          [
            1,
            `$u = ${mean} + ${swing}\\left(\\dfrac{r}{${a}}\\right)^${n}\\cos ${n}\\theta$`,
          ],
        ],
      };
    },
  ],
  past: {
    test: [
      "f3e298e2-3060-4b3e-a941-46f295f62bac",
      "5a95bb0e-3bb1-449f-87c9-62b6f0a82093",
    ],
    final: [
      "6c4a50a8-8b9b-43e0-9870-94980ea6aee9",
      "64ffb9de-9af7-4af4-badc-cc7bb2d95f87",
      "22513151-a32e-4db8-88b4-b86d352db791",
    ],
  },
};
export default lesson;

import { text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { plane } from "./parts";

const near = plane({
  zero: [110, 370],
  unit: 90,
  left: 80,
  right: 540,
  up: 350,
  down: 30,
});
const cross = plane({ zero: [340, 210], unit: 95, left: 280, right: 280 });
/** The curves of z squared: u = x^2 - y^2 and v = 2xy. */
const curves = plane({
  zero: [320, 215],
  unit: 80,
  left: 290,
  right: 300,
  up: 200,
});

const lesson: Lesson = {
  id: "cauchy-riemann",
  course: "Math 2227",
  title: "Cauchy-Riemann equations and harmonic functions",
  topics: [
    "Complex differentiation and Cauchy-Riemann equation",
    "Harmonic functions",
  ],
  asked:
    "In all five finals from 2019 to 2023, for 4 to 7 marks each. You derive the equations, test a function, or find the partner v of a given u.",
  recap: "write",
  stages: {
    step: {
      label:
        "From the point z you can step in every direction. One step goes to the right, by delta x. One goes up, by i delta y.",
      draw: [
        near.axes,
        near.dot(2.2, 1.6),
        text(...near.at(2.02, 1.2), "z"),
        [40, 65, 125, 160, 205, 290, 325].map((a) => {
          const [c, s] = [
            Math.cos((a * Math.PI) / 180),
            Math.sin((a * Math.PI) / 180),
          ];
          return near.arrow(
            2.2 + 0.2 * c,
            1.6 + 0.2 * s,
            2.2 + 1.05 * c,
            1.6 + 1.05 * s,
            { part: "all", tone: "soft" },
          );
        }),
        near.arrow(2.28, 1.6, 4, 1.6, { part: "right", tone: "action" }),
        text(...near.at(4.45, 1.6), "Δx", { part: "right", tone: "action" }),
        near.arrow(2.2, 1.68, 2.2, 3.2, { part: "up", tone: "action" }),
        text(...near.at(2.6, 3.35), "i Δy", { part: "up", tone: "action" }),
      ],
    },
    rays: {
      label:
        "Three ways to zero. Along both axes f over z is zero. Along the line y equals x it is one over one plus i.",
      draw: [
        cross.axes,
        cross.arrow(2, 0, 0.12, 0, { part: "axes", tone: "action" }),
        cross.arrow(0, 1.6, 0, 0.12, { part: "axes", tone: "action" }),
        text(...cross.at(-1.35, 0.4), "f/z = 0", {
          part: "axes",
          tone: "action",
        }),
        cross.line(-1.6, -1.6, 1.6, 1.6, { part: "line", dashed: true }),
        cross.arrow(1.6, 1.6, 0.12, 0.12, { part: "line", tone: "action" }),
        text(...cross.at(1.35, -0.75), "f/z = 1/(1 + i)", {
          part: "line",
          tone: "action",
        }),
        cross.dot(0, 0),
      ],
    },
    harmonic: {
      steps: [
        "$u_x = v_y$, so $u_{xx} = v_{yx}$",
        "$u_y = -v_x$, so $u_{yy} = -v_{xy}$",
        "If continuous, $v_{yx} = v_{xy}$. Add both lines",
        "$u_{xx} + u_{yy} = 0$",
      ],
    },
    grid: {
      label:
        "Two families of hyperbolas, for z squared. The curves of constant u and those of constant v meet at right angles.",
      draw: [
        curves.axes,
        [0.8, 1.9].map((a) =>
          [1, -1].map((side) => [
            curves.trace(
              (t) => [side * a * Math.cosh(t), a * Math.sinh(t)],
              -Math.asinh(1.95 / a),
              Math.asinh(1.95 / a),
              { part: "u" },
            ),
            curves.trace(
              (t) => [a * Math.sinh(t), side * a * Math.cosh(t)],
              -Math.acosh(2 / a),
              Math.acosh(2 / a),
              { part: "u" },
            ),
          ]),
        ),
        [0.45, 1.6].map((k) =>
          [
            [1, 1],
            [-1, 1],
            [-1, -1],
            [1, -1],
          ].map(([a, b]) =>
            curves.trace((t) => [a * t, (b * k) / t], k / 1.95, 2.9, {
              part: "v",
              tone: "action",
            }),
          ),
        ),
        text(575, 155, "v = c", { part: "v", tone: "action", at: "start" }),
        text(560, 50, "u = c", { part: "u", at: "start" }),
      ],
    },
    find: {
      steps: [
        "$u = 3x^2y - y^3$",
        "$v_y = u_x = 6xy$",
        "$v = 3xy^2 + g(x)$",
        "$v_x = 3y^2 + g'$ has to be $-u_y = -3x^2 + 3y^2$",
        "$g' = -3x^2$, so $g = -x^3 + c$",
        "$v = 3xy^2 - x^3 + c$",
      ],
    },
    write: {
      steps: [
        "Analytic: has a derivative in a whole region",
        "Steps $\\Delta x$ and $i\\Delta y$ give the same $f'$",
        "$u_x = v_y$ and $u_y = -v_x$",
        "Harmonic: $u_{xx} + u_{yy} = 0$",
        "$v$: integrate $v_y = u_x$, add $g(x)$, then use $v_x = -u_y$",
        "One point: come in along $y = mx$",
      ],
    },
  },
  scenes: [
    {
      id: "derive",
      title: "The same from every side",
      lines: [
        {
          say: "The derivative divides a small step of f by a small step of z. But in a plane, z can step in every direction.",
          text: "The derivative divides a small step of $f$ by a small step of $z$. But in a plane, $z$ can step in every direction.",
          cue: "step:all",
          formula:
            "f'(z) = \\lim_{\\Delta z \\to 0} \\dfrac{\\Delta f}{\\Delta z}",
        },
        {
          say: "Step to the right. Only x changes, so we get the derivatives by x.",
          text: "Step to the right. Only $x$ changes, so we get the derivatives by $x$.",
          cue: "step:right",
          formula: "f' = u_x + i\\,v_x",
        },
        {
          say: "Step up. Now z changes by i times delta y, and one over i is minus i.",
          text: "Step up. Now $z$ changes by $i\\,\\Delta y$, and $1/i = -i$.",
          cue: "step:up",
          formula: "f' = \\dfrac{u_y + i\\,v_y}{i} = v_y - i\\,u_y",
        },
        {
          say: "Both results have to be the same. Compare the real parts, then the imaginary parts. These are the Cauchy-Riemann equations.",
          cue: "step:right,up",
          formula: "u_x = v_y \\qquad u_y = -v_x",
        },
        {
          say: "If they hold in a whole region, and these derivatives are continuous, then f has a derivative everywhere there. It is analytic.",
          text: "If they hold in a whole region, and these derivatives are continuous, then $f$ has a derivative everywhere there. It is **analytic**.",
          cue: "step:right,up,all",
        },
      ],
      stop: {
        question: "Take $f = \\bar z = x - iy$. Which equation fails?",
        choices: [
          "$u_x = v_y$",
          "$u_y = -v_x$",
          "Both of them",
          "None, so $\\bar z$ is analytic",
        ],
        answer: 0,
        because:
          "$u = x$ and $v = -y$, so $u_x = 1$ but $v_y = -1$. The other two are zero. One failure is enough.",
      },
    },
    {
      id: "point",
      title: "A trap at one point",
      lines: [
        {
          say: "At a single point, the two equations alone are not enough. Look at the cube root of x y squared, at zero.",
          text: "At a single point, the two equations alone are not enough. Look at $\\sqrt[3]{xy^2}$ at zero.",
          cue: "rays",
          formula: "f = \\sqrt[3]{xy^2}",
        },
        {
          say: "On both axes f is zero. So all four derivatives are zero there, and the equations hold.",
          text: "On both axes $f$ is zero. So all four derivatives are zero there, and the equations hold.",
          cue: "rays:axes",
        },
        {
          say: "But come in along the line y equals x. Now f over z is one over one plus i. So f has no derivative at zero.",
          text: "But come in along the line $y = x$. Now $f/z$ is $1/(1 + i)$. So $f$ has no derivative at zero.",
          cue: "rays:line",
          formula: "\\dfrac{f}{z} = \\dfrac{x}{x + ix} = \\dfrac{1}{1 + i}",
        },
        {
          say: "Another trap is the squared length of z. It has a derivative at zero, but at no other point. So it is analytic nowhere.",
          text: "Another trap is $|z|^2$. It has a derivative at zero, but at no other point. So it is analytic nowhere.",
          cue: "step",
          formula: "f = |z|^2: \\quad \\dfrac{f}{z} = \\bar z \\to 0",
        },
      ],
    },
    {
      id: "harmonic",
      title: "Harmonic functions",
      lines: [
        {
          say: "Differentiate once more: the first equation by x, and the second by y.",
          text: "Differentiate once more: the first equation by $x$, and the second by $y$.",
          cue: "harmonic:2",
        },
        {
          say: "Add them, and v drops out. What stays is Laplace's equation. A function that obeys it is called harmonic.",
          text: "Add them, and $v$ drops out. What stays is Laplace’s equation. A function that obeys it is called **harmonic**.",
          cue: "harmonic:4",
          formula: "u_{xx} + u_{yy} = 0",
        },
        {
          say: "The same works for v. So both parts of an analytic function are harmonic.",
          text: "The same works for $v$. So both parts of an analytic function are harmonic.",
          cue: "harmonic:4",
          formula: "v_{xx} + v_{yy} = 0",
        },
        {
          say: "There is a picture too. Where the derivative is not zero, curves of constant u and of constant v cross at right angles.",
          text: "There is a picture too. Where $f' \\ne 0$, curves of constant $u$ and of constant $v$ cross at right angles.",
          cue: "grid",
          formula: "",
        },
        {
          say: "To prove it, multiply their slopes. With the two equations, the product is minus one.",
          cue: "grid:u,v",
          formula:
            "\\dfrac{-u_x}{u_y} \\cdot \\dfrac{-v_x}{v_y} = \\dfrac{-v_y}{u_y} \\cdot \\dfrac{u_y}{v_y} = -1",
        },
      ],
    },
    {
      id: "partner",
      title: "Find the partner",
      lines: [
        {
          say: "Often you get u, and have to find v. It is called the harmonic conjugate. The first equation gives its derivative by y.",
          text: "Often you get $u$, and have to find $v$. It is called the harmonic conjugate. The first equation gives its derivative by $y$.",
          cue: "find:2",
        },
        {
          say: "Integrate by y. The part that you can't see may still depend on x, so add g of x.",
          text: "Integrate by $y$. The part that you can’t see may still depend on $x$, so add $g(x)$.",
          cue: "find:3",
        },
        {
          say: "Then the second equation tells you g.",
          text: "Then the second equation tells you $g$.",
          cue: "find:5",
        },
        {
          say: "Now v is complete, up to a constant.",
          text: "Now $v$ is complete, up to a constant.",
          cue: "find:6",
        },
        {
          say: "To write f with z alone, put z for x, and zero for y.",
          text: "To write $f$ with $z$ alone, put $z$ for $x$, and 0 for $y$.",
          cue: "find:6",
          formula: "f(z) = -iz^3 + ic",
        },
      ],
      stop: {
        question: "You know $v_y = 2x + 3$. What is $v$?",
        choices: [
          "$2xy + 3y$",
          "$2xy + 3y + g(x)$",
          "$2xy + 3y + g(y)$",
          "$x^2 + 3x + g(y)$",
        ],
        answer: 1,
        because:
          "You integrate by $y$, so $x$ counts as a number. Anything that has only $x$ in it vanished in $v_y$, and has to come back as $g(x)$.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Say what analytic means. Then take the two steps, and compare them. That is the whole derivation.",
          cue: "write:3",
        },
        {
          say: "To show that u is harmonic, add its two second derivatives, and get zero.",
          text: "To show that $u$ is harmonic, add its two second derivatives, and get zero.",
          cue: "write:4",
        },
        {
          say: "To find v, integrate one equation, and use the other one for g.",
          text: "To find $v$, integrate one equation, and use the other one for $g$.",
          cue: "write:5",
        },
        {
          say: "If you are asked about one point only, try a line with the slope m. If m stays in the answer, there is no derivative.",
          text: "If you are asked about one point only, try a line with the slope $m$. If $m$ stays in the answer, there is no derivative.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const a = rand.of([3, 6, 9]);
    const [x, y] = rand.of([
      [2, 1],
      [1, 3],
      [3, 2],
    ]);
    const [u, v, ...wrong] = rand.of([
      ["2xy", "y^2 - x^2", "x^2 - y^2", "x^2 + y^2", "2xy"],
      ["x^2 - y^2", "2xy", "-2xy", "y^2 - x^2", "x^2 + y^2"],
      [
        "e^x\\cos y",
        "e^x\\sin y",
        "-e^x\\sin y",
        "e^x\\cos y",
        "e^{-x}\\sin y",
      ],
    ]);
    return [
      number(
        `$u = ${a}x^2y + ky^3$ has to be harmonic. Which $k$ does it need?`,
        -a / 3,
        "",
        `$u_{xx} = ${2 * a}y$ and $u_{yy} = 6ky$. Their sum is zero when $k = -${2 * a}/6 = -${a / 3}$.`,
      ),
      number(
        `$f = u + iv$ is analytic, with $u = x^3 - 3xy^2$. How big is $v_x$ at $x = ${x}$, $y = ${y}$?`,
        6 * x * y,
        "",
        `$v_x = -u_y = 6xy = 6 \\times ${x} \\times ${y} = ${6 * x * y}$. The minus is easy to forget.`,
      ),
      choice(
        rand,
        `Which $v$ makes $${u} + iv$ analytic?`,
        [`$${v}$`, ...wrong.map((one) => `$${one}$`)],
        `Test both equations: $u_x = v_y$ and $u_y = -v_x$. A wrong sign breaks at least one of them.`,
      ),
      sort(
        rand,
        "Which functions are analytic in the whole plane?",
        {
          Analytic: ["$z^3 + 2z$", "$e^z$", "$\\sin z$"],
          "Not analytic": ["$\\bar z$", "$|z|^2$", "$\\text{Re}\\,z$"],
        },
        "Functions made from $z$ alone pass the test. As soon as $\\bar z$ is hidden inside, as in $|z|^2 = z\\bar z$, the equations fail.",
      ),
      order(
        rand,
        "You know $u$ and want the harmonic conjugate $v$. What comes first?",
        [
          "Find $u_x$, and write it for $v_y$",
          "Integrate by $y$, and add $g(x)$",
          "Differentiate by $x$, and compare with $-u_y$",
          "Integrate $g'(x)$, and put $g$ into $v$",
        ],
        "The first equation gives almost all of $v$. The second one only has to find $g$.",
      ),
      choice(
        rand,
        "At zero all four derivatives $u_x, u_y, v_x, v_y$ are zero. What does that prove?",
        [
          "Only that the equations hold at zero",
          "That $f$ is analytic at zero",
          "That $f'(0) = 0$",
          "That $f$ is constant near zero",
        ],
        "The four derivatives only look along the axes. Another line, such as $y = mx$, can still give another value.",
      ),
      choice(
        rand,
        "In polar form the equations are $u_r = \\frac1r v_\\theta$ and $v_r = -\\frac1r u_\\theta$. Test $\\log z = \\ln r + i\\theta$ with them.",
        [
          "Both hold, because $u_r = \\frac1r$ and $v_\\theta = 1$",
          "The first fails, because $u_r = \\frac1r$ and $v_\\theta = 0$",
          "The second fails, because $v_r = 1$",
          "Both fail, because $u_\\theta = 1$",
        ],
        "$u = \\ln r$ has no $\\theta$ in it, and $v = \\theta$ has no $r$. So $u_\\theta = v_r = 0$. One branch of $\\log z$ is analytic, away from 0 and its branch line.",
      ),
    ];
  },
  written: [
    (rand) => {
      const a = rand.of([1, 2]);
      const e = a === 1 ? "e^x" : "e^{2x}";
      const t = a === 1 ? "" : "2";
      return {
        ask: `Show that $u = ${e}(x\\cos ${t}y - y\\sin ${t}y)$ is harmonic. Find $v$ so that $f(z) = u + iv$ is analytic, and write $f$ with $z$ alone.`,
        guide: [
          [
            1,
            `$u_x = ${e}(${t}x\\cos ${t}y - ${t}y\\sin ${t}y + \\cos ${t}y)$ and $u_y = ${e}(-${t}x\\sin ${t}y - \\sin ${t}y - ${t}y\\cos ${t}y)$`,
          ],
          [
            1,
            `$u_{xx} = ${e}(${a * a === 1 ? "" : 4}x\\cos ${t}y - ${a * a === 1 ? "" : 4}y\\sin ${t}y + ${2 * a}\\cos ${t}y) = -u_{yy}$, so $u$ is harmonic`,
          ],
          [1, "$v_y = u_x$. Integrate by $y$, and add $g(x)$"],
          [
            2,
            `$v = ${e}(x\\sin ${t}y + y\\cos ${t}y) + c$, because $v_x = -u_y$ gives $g' = 0$`,
          ],
          [
            1,
            `Put $x = z$, $y = 0$: $f(z) = z\\,${a === 1 ? "e^z" : "e^{2z}"} + ic$`,
          ],
        ],
      };
    },
    () => ({
      ask: "Derive the Cauchy-Riemann equations for an analytic function $f(z) = u + iv$. Check them for $f(z) = z^2 + z$.",
      guide: [
        [
          1,
          "$f'(z) = \\lim \\Delta f/\\Delta z$ exists, so it is the same for every direction of $\\Delta z$",
        ],
        [1, "$\\Delta z = \\Delta x$: $f' = u_x + iv_x$"],
        [1, "$\\Delta z = i\\Delta y$: $f' = v_y - iu_y$"],
        [1, "Compare: $u_x = v_y$ and $u_y = -v_x$"],
        [
          1,
          "$u = x^2 - y^2 + x$ and $v = 2xy + y$: $u_x = 2x + 1 = v_y$ and $u_y = -2y = -v_x$",
        ],
      ],
    }),
  ],
  past: {
    test: [
      "af776cf8-c81b-4dba-8a6a-eb641737ba9e",
      "64dcbd9c-4411-4c29-a8ff-bcbcc1386c99",
      "b4799491-ddc4-4054-8762-a0ec2044bfa6",
    ],
    final: [
      "87e6ff7c-5898-4797-a964-d9b4fd8f82eb",
      "fb1a7eb2-24eb-4561-82cd-01271cbf440b",
      "b540c3e8-eb6f-4393-b363-0982417178fd",
      "8d2737a5-79f4-4353-9f23-3e5adfaca405",
      "07b1d9b2-bab0-473a-9a41-3bc0a029b675",
      "eb3cf14c-3bb1-48af-b844-151640195979",
    ],
  },
};
export default lesson;

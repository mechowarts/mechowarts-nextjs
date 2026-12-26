import { arrow, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { plane, region, tidy } from "./parts";

const small = plane({ zero: [340, 210], unit: 50 });
const poles = plane({
  zero: [220, 210],
  unit: 75,
  left: 200,
  right: 430,
  up: 200,
  down: 190,
});

const lesson: Lesson = {
  id: "cauchy-integral",
  course: "Math 2227",
  title: "Cauchy’s integral formula",
  topics: ["Cauchy’s integral formula", "Liouville’s theorem"],
  asked:
    "Finals gave 6 marks for an integral around a circle in 2019, 2020 and 2021, and class tests 5 to 7. Liouville’s theorem has not come yet.",
  recap: "write",
  stages: {
    shrink: {
      label:
        "A closed curve C with the point a inside. The curve is shrunk to a tiny circle around a.",
      draw: [
        region({ part: "edge", tone: "action" }),
        text(600, 85, "C", { part: "edge", tone: "action" }),
        small.cross(0, 0, { part: "point" }),
        text(...small.at(0.55, -0.5), "a", { part: "point" }),
        small.circle(0, 0, 1.3, { part: "tiny", tone: "action" }),
        [
          [155, 210, 258, 210],
          [525, 210, 422, 210],
          [225, 95, 278, 150],
          [455, 95, 402, 150],
          [225, 325, 278, 270],
          [455, 325, 402, 270],
        ].map(([a, b, c, d]) =>
          arrow(a, b, c, d, { part: "in", tone: "soft", only: true }),
        ),
      ],
    },
    proof: {
      steps: [
        "Shrink $C$ to the circle $z = a + \\varepsilon e^{i\\theta}$",
        "$dz = i\\varepsilon e^{i\\theta}\\,d\\theta$, and $\\varepsilon$ cancels",
        "$\\displaystyle\\int_0^{2\\pi} f(a + \\varepsilon e^{i\\theta})\\,i\\,d\\theta$",
        "$\\varepsilon \\to 0$: $f(a + \\varepsilon e^{i\\theta}) \\to f(a)$",
        "So the integral is $2\\pi i\\,f(a)$",
      ],
    },
    poles: {
      label:
        "The circle of radius two around zero. The singular point zero is inside, and the singular point four is outside.",
      draw: [
        poles.axes,
        poles.circle(0, 0, 2, { part: "circle", tone: "action" }),
        text(...poles.at(1.85, 1.6), "|z| = 2", {
          part: "circle",
          tone: "action",
          at: "start",
        }),
        poles.cross(0, 0, { part: "in" }),
        text(...poles.at(0.35, -0.4), "0", { part: "in" }),
        poles.cross(4, 0, { part: "out" }),
        text(...poles.at(4, -0.45), "4", { part: "out" }),
      ],
    },
    use: {
      steps: [
        "Singular points: 0 and 4",
        "Inside $|z| = 2$: only 0",
        "The rest is $f(z) = \\dfrac{\\cos z}{z - 4}$",
        "$f(0) = -\\dfrac14$",
        "Result: $2\\pi i \\cdot \\left(-\\dfrac14\\right) = -\\dfrac{\\pi i}{2}$",
      ],
    },
    two: {
      steps: [
        "$\\dfrac{1}{(z - 1)(z - 3)} = \\dfrac12\\left(\\dfrac{1}{z - 3} - \\dfrac{1}{z - 1}\\right)$",
        "The formula for $a = 3$ and for $a = 1$",
        "$\\displaystyle\\oint = \\dfrac12 \\cdot 2\\pi i\\,[f(3) - f(1)]$",
      ],
    },
    power: {
      steps: [
        "Power 3 means $n = 2$",
        "$f = e^{3z}$, so $f'' = 9e^{3z}$",
        "At the singular point: $f''(1) = 9e^3$",
        "$\\dfrac{2\\pi i}{2!} \\cdot 9e^3 = 9\\pi i\\,e^3$",
      ],
    },
    big: {
      label: "Circles around the point a with a growing radius R.",
      draw: [
        small.cross(0, 0),
        text(...small.at(-0.6, -0.5), "a"),
        [1.2, 2.2, 3.4].map((r) =>
          small.circle(0, 0, r, {
            tone: r > 3 ? "action" : "soft",
            part: r > 3 ? "last" : "first",
          }),
        ),
        small.arrow(0, 0, 3.4 * Math.cos(0.5), 3.4 * Math.sin(0.5), {
          part: "last",
          tone: "action",
        }),
        text(...small.at(1.5, 1.35), "R", { part: "last", tone: "action" }),
        text(...small.at(5.2, 2.4), "R → ∞", { part: "last", tone: "action" }),
      ],
    },
    write: {
      steps: [
        "Draw $C$, and mark the singular points",
        "None inside: the integral is 0",
        "One inside: the rest is $f$, and $\\oint = 2\\pi i\\,f(a)$",
        "Two inside: partial fractions first",
        "Power $n + 1$: $\\oint = \\dfrac{2\\pi i}{n!}\\,f^{(n)}(a)$",
        "Proof: shrink $C$, then $f \\to f(a)$",
      ],
    },
  },
  scenes: [
    {
      id: "idea",
      title: "The edge knows the middle",
      lines: [
        {
          say: "Take an analytic function f, and divide it by z minus a. Now it breaks down at one point, a. We call that a singular point.",
          text: "Take an analytic function $f$, and divide it by $z - a$. Now it breaks down at one point, $a$. We call that a **singular point**.",
          cue: "shrink:edge,point",
          formula: "\\oint_C \\dfrac{f(z)}{z - a}\\,dz",
        },
        {
          say: "Between C and a tiny circle around a, nothing is wrong. So you may shrink C to that circle, and the integral stays the same.",
          text: "Between $C$ and a tiny circle around $a$, nothing is wrong. So you may shrink $C$ to that circle, and the integral stays the same.",
          cue: "shrink:in,tiny,edge",
        },
        {
          say: "On a tiny circle, f hardly changes. It is almost f of a. So take it out of the integral.",
          text: "On a tiny circle, $f$ hardly changes. It is almost $f(a)$. So take it out of the integral.",
          cue: "shrink:tiny,point",
          formula: "f(a)\\oint \\dfrac{dz}{z - a}",
        },
        {
          say: "The rest is two pi i. So the values on the curve tell you the value in the middle. This is Cauchy's integral formula.",
          text: "The rest is $2\\pi i$. So the values on the curve tell you the value in the middle. This is Cauchy’s integral formula.",
          cue: "shrink:edge,point",
          formula: "\\oint_C \\dfrac{f(z)}{z - a}\\,dz = 2\\pi i\\,f(a)",
        },
        {
          say: "To prove it, write the same idea with an angle theta, and let epsilon go to zero.",
          text: "To prove it, write the same idea with an angle $\\theta$, and let $\\varepsilon$ go to zero.",
          cue: "proof:5",
        },
      ],
      stop: {
        question:
          "$C$ is the circle $|z| = 1$. How big is $\\displaystyle\\oint_C \\dfrac{e^z}{z - 2}\\,dz$?",
        choices: ["$2\\pi i\\,e^2$", "$2\\pi i$", "0", "$2\\pi i\\,e$"],
        answer: 2,
        because:
          "The singular point 2 is outside the circle. Inside, everything is analytic, so Cauchy’s theorem gives 0.",
      },
    },
    {
      id: "use",
      title: "How to use it",
      lines: [
        {
          say: "Always draw the curve first, and mark the singular points. Here zero is inside, and four is outside.",
          cue: "poles",
          formula: "\\oint_{|z| = 2} \\dfrac{\\cos z}{z(z - 4)}\\,dz",
        },
        {
          say: "Only the factor z belongs to the point inside. All the rest is f, also the part with four.",
          text: "Only the factor $z$ belongs to the point inside. All the rest is $f$, also the part with 4.",
          cue: "use:3",
        },
        {
          say: "Put zero into f, and multiply by two pi i. That is the whole answer.",
          text: "Put 0 into $f$, and multiply by $2\\pi i$. That is the whole answer.",
          cue: "use:5",
        },
        {
          say: "If two singular points are inside, split the fraction first. Then use the formula once for each point.",
          cue: "two:3",
          formula: "\\oint_{|z| = 4} \\dfrac{f(z)}{(z - 1)(z - 3)}\\,dz",
        },
      ],
    },
    {
      id: "power",
      title: "When the bottom has a power",
      lines: [
        {
          say: "What if z minus a has a power? Differentiate the formula by a. Every time, the power grows by one.",
          text: "What if $z - a$ has a power? Differentiate the formula by $a$. Every time, the power grows by one.",
          cue: "shrink:edge,point",
          formula:
            "\\oint_C \\dfrac{f(z)}{(z - a)^{n+1}}\\,dz = \\dfrac{2\\pi i}{n!}\\,f^{(n)}(a)",
        },
        {
          say: "So a power of three needs the second derivative, and two factorial.",
          cue: "power:2",
          formula: "\\oint_{|z| = 2} \\dfrac{e^{3z}}{(z - 1)^3}\\,dz",
        },
        {
          say: "Put in the singular point, and multiply. The derivative is always one less than the power.",
          cue: "power:4",
        },
      ],
      stop: {
        question:
          "What do you need for $\\displaystyle\\oint \\dfrac{f(z)}{(z - a)^4}\\,dz$?",
        choices: [
          "$f^{(4)}(a)$ and $4!$",
          "$f'''(a)$ and $4!$",
          "$f'''(a)$ and $3!$",
          "$f(a)^4$",
        ],
        answer: 2,
        because:
          "$n + 1 = 4$, so $n = 3$. Both the derivative and the factorial use $n$.",
      },
    },
    {
      id: "liouville",
      title: "Liouville’s theorem",
      lines: [
        {
          say: "Say f is analytic in the whole plane, and its size never goes over M.",
          text: "Say $f$ is analytic in the whole plane, and its size never goes over $M$.",
          cue: "big:first",
        },
        {
          say: "Then the formula says that the derivative is at most M over R, on a circle of any size. Let R grow, and the derivative has to be zero.",
          text: "Then the formula says that the derivative is at most $M/R$, on a circle of any size. Let $R$ grow, and the derivative has to be zero.",
          cue: "big:last,first",
          formula: "|f'(a)| \\le \\dfrac{M}{R} \\to 0",
        },
        {
          say: "So f is constant. That is Liouville's theorem.",
          text: "So $f$ is constant. That is Liouville’s theorem.",
          cue: "big:last,first",
          formula: "f(z) = \\text{constant}",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Draw the curve, and say for each singular point if it is inside. This line earns marks.",
          cue: "write:1",
        },
        {
          say: "With none inside, the answer is zero. With one inside, put it into the rest.",
          cue: "write:3",
        },
        {
          say: "With two inside, split the fraction first.",
          cue: "write:4",
        },
        {
          say: "With a power, take the derivative that is one lower, and divide by its factorial.",
          cue: "write:5",
        },
        {
          say: "And for the proof, shrink the curve until f is only f of a.",
          text: "And for the proof, shrink the curve until $f$ is only $f(a)$.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const [a, k] = rand.of([
      [2, 1],
      [1, 4],
      [-2, 3],
      [-1, 5],
    ]);
    const third = rand.of([1, 2, 3]);
    const [p, q] = rand.of([
      [1, 2],
      [1, 3],
      [2, 3],
      [-1, 3],
    ]);
    const bracket = (n: number) => (n < 0 ? `z + ${-n}` : `z - ${n}`);
    const out = rand.of([3, 4, 5]);
    return [
      number(
        `$C$ is the circle $|z| = 3$. How big is $\\displaystyle\\frac{1}{2\\pi i}\\oint_C \\dfrac{z^2 + ${k}}{${bracket(a)}}\\,dz$?`,
        a * a + k,
        "",
        `The point $${a}$ is inside, and $f = z^2 + ${k}$. So the answer is $f(${a}) = ${a * a} + ${k} = ${a * a + k}$.`,
      ),
      choice(
        rand,
        `$C$ is $|z| = 2$. What is $\\displaystyle\\oint_C \\dfrac{\\cos z}{z(z - ${out})}\\,dz$?`,
        [
          `$-\\dfrac{2\\pi i}{${out}}$`,
          `$\\dfrac{2\\pi i}{${out}}$`,
          "$2\\pi i$",
          `$\\dfrac{2\\pi i}{${out}}(\\cos ${out} - 1)$`,
        ],
        `Only 0 is inside. The rest is $f = \\cos z/(z - ${out})$, and $f(0) = -1/${out}$. The point ${out} is outside, so it adds nothing.`,
      ),
      sort(
        rand,
        "The curve is the circle $|z - 1| = 2$. Which singular points are inside?",
        {
          Inside: ["$z = 0$", "$z = 2 + i$", "$z = 2.5$"],
          Outside: ["$z = -2$", "$z = 3i$", "$z = 1 + 3i$"],
        },
        "Measure the distance from the middle, which is 1. It has to be less than 2. For $3i$ it is $\\sqrt{10}$.",
      ),
      number(
        `$C$ is $|z| = 4$. How big is $\\displaystyle\\frac{1}{2\\pi i}\\oint_C \\dfrac{z^4}{(z - ${third})^3}\\,dz$?`,
        6 * third * third,
        "",
        `Power 3 means $n = 2$. $f'' = 12z^2$, and it is divided by $2! = 2$. So the answer is $6 \\times ${third}^2 = ${6 * third * third}$.`,
      ),
      number(
        `Both singular points are inside $|z| = 5$. How big is $\\displaystyle\\frac{1}{2\\pi i}\\oint_C \\dfrac{z^2}{(${bracket(p)})(${bracket(q)})}\\,dz$?`,
        p + q,
        "",
        `Partial fractions give $\\dfrac{f(${q}) - f(${p})}{${q - p}} = \\dfrac{${q * q} - ${p * p}}{${q - p}} = ${tidy(p + q)}$.`,
      ),
      order(
        rand,
        "Prove Cauchy’s integral formula. What comes first?",
        [
          "Shrink $C$ to a tiny circle around $a$",
          "Put $z = a + \\varepsilon e^{i\\theta}$ into the integral",
          "Cancel $\\varepsilon e^{i\\theta}$ above and below",
          "Let $\\varepsilon \\to 0$, so $f$ becomes $f(a)$",
        ],
        "What is left is $f(a)\\int_0^{2\\pi} i\\,d\\theta = 2\\pi i\\,f(a)$.",
      ),
    ];
  },
  written: [
    (rand) => {
      const k = rand.of([1, 2, 3]);
      const e = k === 1 ? "e^z" : `e^{${k}z}`;
      const value = k === 1 ? "e" : `e^{${k}}`;
      return {
        ask: `State Cauchy’s integral formula. Use it to evaluate $\\displaystyle\\oint_C \\frac{${e}}{z(z - 1)}\\,dz$, where $C$ is the circle $|z| = 2$.`,
        guide: [
          [
            2,
            "$f$ is analytic inside and on a simple closed curve $C$, and $a$ is inside: $\\displaystyle\\oint_C \\frac{f(z)}{z - a}\\,dz = 2\\pi i\\,f(a)$",
          ],
          [1, "The singular points 0 and 1 are both inside $|z| = 2$"],
          [
            1,
            "Partial fractions: $\\dfrac{1}{z(z - 1)} = \\dfrac{1}{z - 1} - \\dfrac1z$",
          ],
          [
            2,
            `$f = ${e}$: $2\\pi i\\,[f(1) - f(0)] = 2\\pi i\\,(${value} - 1)$`,
          ],
        ],
      };
    },
    (rand) => {
      const [n, factorial] = rand.of([
        [2, 2],
        [3, 6],
      ]);
      return {
        ask: `Evaluate $\\displaystyle\\oint_C \\frac{\\sin 2z}{(z - \\pi)^{${n + 1}}}\\,dz$, where $C$ is the circle $|z| = 4$.`,
        guide: [
          [1, "$\\pi \\approx 3.14$ is inside the circle of radius 4"],
          [
            1,
            `$\\displaystyle\\oint_C \\frac{f(z)}{(z - a)^{n+1}}\\,dz = \\frac{2\\pi i}{n!}\\,f^{(n)}(a)$ with $n = ${n}$ and $a = \\pi$`,
          ],
          [
            1,
            n === 2
              ? "$f'' = -4\\sin 2z$, so $f''(\\pi) = 0$"
              : "$f''' = -8\\cos 2z$, so $f'''(\\pi) = -8$",
          ],
          [
            1,
            n === 2
              ? "The integral is 0"
              : `$\\dfrac{2\\pi i}{${factorial}} \\cdot (-8) = -\\dfrac{8\\pi i}{3}$`,
          ],
        ],
      };
    },
  ],
  past: {
    test: [
      "379b87a0-9521-4148-be86-29adb35675fb",
      "163a58e2-25e4-4f33-9d62-fce3f35871f5",
      "c3a49a3c-30b7-4594-a87c-d4c0c24a0850",
    ],
    final: [
      "18aa887f-c072-4296-a573-7f0139e9db92",
      "b3ee779e-e4ec-496c-925e-aebcf6bbdb05",
      "25a966f8-1b3e-4330-99b2-0c2f25f4539c",
    ],
  },
};
export default lesson;

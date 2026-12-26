import { text, type Draw } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { head, plane, tidy, type Point } from "./parts";

const cis = (r: number, degrees: number): Point => [
  r * Math.cos((degrees * Math.PI) / 180),
  r * Math.sin((degrees * Math.PI) / 180),
];
const upper = plane({
  zero: [340, 290],
  unit: 50,
  left: 310,
  right: 310,
  up: 285,
  down: 125,
});
const unit = plane({
  zero: [420, 210],
  unit: 115,
  left: 400,
  right: 240,
  up: 200,
  down: 190,
});
const middle = plane({ zero: [340, 210], unit: 55, up: 205, down: 195 });

/** The real axis and a big half circle above it. */
const half: Draw = [
  upper.axes,
  upper.line(-4.6, 0, 4.6, 0, { part: "line", tone: "action" }),
  head(...upper.at(2.6, 0), 0, { part: "line", tone: "action" }),
  upper.arc(0, 0, 4.6, 0, 180, { part: "arc", tone: "action" }),
  head(...upper.at(...cis(4.6, 48)), 138, { part: "arc", tone: "action" }),
  text(...upper.at(4.7, -0.55), "R", { part: "arc line" }),
  text(...upper.at(-4.7, -0.55), "−R", { part: "arc line" }),
  upper.cross(0, 1, { part: "up" }),
  upper.cross(0, 2, { part: "up" }),
  text(...upper.at(0.5, 1), "i", { part: "up" }),
  text(...upper.at(0.65, 2), "2i", { part: "up" }),
  upper.cross(0, -1, { part: "down" }),
  upper.cross(0, -2, { part: "down" }),
];

const lesson: Lesson = {
  id: "contour-integrals",
  course: "Math 2227",
  title: "Real integrals by contour integration",
  topics: ["Contour integration"],
  asked:
    "In the finals of 2021, 2022 and 2023, for 6 to 10 marks in all. Often you choose two out of three integrals.",
  recap: "write",
  stages: {
    half: {
      label:
        "The real axis from minus R to R, closed by a half circle above it. The poles i and two i lie inside. Two more poles lie below the axis.",
      draw: half,
    },
    above: {
      steps: [
        "At $i$: $\\dfrac{1}{2i\\,(i^2 + 4)} = \\dfrac{1}{6i}$",
        "At $2i$: $\\dfrac{1}{(4i^2 + 1)\\,4i} = -\\dfrac{1}{12i}$",
        "$2\\pi i\\left(\\dfrac{1}{6i} - \\dfrac{1}{12i}\\right) = \\dfrac{\\pi}{6}$",
        "From 0 to $\\infty$: half of it, $\\dfrac{\\pi}{12}$",
      ],
    },
    eight: {
      label:
        "The eight points where z to the eight is minus one lie on the unit circle. Four of them are above the real axis.",
      draw: [
        middle.axes,
        middle.circle(0, 0, 2.6, { tone: "soft", dashed: true }),
        Array.from({ length: 8 }, (_, k) => {
          const a = 22.5 + 45 * k;
          return middle.cross(...cis(2.6, a), {
            part: a < 180 ? "up" : "down",
            tone: a < 180 ? "action" : "ink",
          });
        }),
        text(...middle.at(4.1, 2.4), "z^8 = −1", { tone: "action" }),
      ],
    },
    turn: {
      label:
        "The unit circle. The point z has the angle theta. The pole minus one third is inside, the pole minus three is outside.",
      draw: [
        unit.axes,
        unit.circle(0, 0, 1, { part: "circle", tone: "action" }),
        unit.circle(0, 0, 1, { part: "circle", moves: true }),
        unit.line(0, 0, ...cis(1, 42), { part: "point" }),
        unit.dot(...cis(1, 42), { part: "point" }),
        text(...unit.at(...cis(1.45, 36)), "z = e^{iθ}", { part: "point" }),
        text(...unit.at(0.42, 0.16), "θ", { part: "point" }),
        unit.cross(-1 / 3, 0, { part: "in" }),
        text(...unit.at(-0.36, -0.26), "−1/3", { part: "in" }),
        unit.cross(-3, 0, { part: "out" }),
        text(...unit.at(-3, -0.26), "−3", { part: "out" }),
      ],
    },
    swap: {
      steps: [
        "$\\cos\\theta = \\dfrac12\\left(z + \\dfrac1z\\right)$, $\\;d\\theta = \\dfrac{dz}{iz}$",
        "$\\displaystyle\\oint \\dfrac{2\\,dz}{i(3z^2 + 10z + 3)}$",
        "Zeros of the bottom: $-\\dfrac13$ and $-3$",
        "At $-\\dfrac13$: $\\dfrac{2}{i(6z + 10)} = \\dfrac{2}{8i}$",
        "$2\\pi i \\cdot \\dfrac{2}{8i} = \\dfrac{\\pi}{2}$",
      ],
    },
    dent: {
      label:
        "The half circle again, but the path on the real axis goes over the point zero in a small half circle.",
      draw: [
        upper.axes,
        upper.line(-4.6, 0, -0.9, 0, { part: "line", tone: "action" }),
        upper.line(0.9, 0, 4.6, 0, { part: "line", tone: "action" }),
        head(...upper.at(-2.5, 0), 0, { part: "line", tone: "action" }),
        head(...upper.at(3, 0), 0, { part: "line", tone: "action" }),
        upper.arc(0, 0, 4.6, 0, 180, { part: "arc", tone: "action" }),
        head(...upper.at(...cis(4.6, 48)), 138, {
          part: "arc",
          tone: "action",
        }),
        upper.arc(0, 0, 0.9, 180, 0, { part: "dent", tone: "action" }),
        head(...upper.at(...cis(0.9, 40)), -45, {
          part: "dent",
          tone: "action",
        }),
        upper.cross(0, 0, { part: "dent" }),
        text(...upper.at(-1.4, 1.2), "−πi", { part: "dent", tone: "action" }),
        text(...upper.at(-0.4, -0.65), "0", { part: "dent" }),
      ],
    },
    key: {
      label:
        "A path like a keyhole. It runs out just above the positive axis, around a big circle, back just below the axis, and around zero in a small circle. The pole minus one lies inside.",
      draw: [
        middle.axes,
        middle.arc(0, 0, 3.3, 5, 355, { part: "big", tone: "action" }),
        head(...middle.at(...cis(3.3, 120)), 210, {
          part: "big",
          tone: "action",
        }),
        middle.line(0.55, 0.29, 3.28, 0.29, { part: "above", tone: "action" }),
        head(...middle.at(2.2, 0.29), 0, { part: "above", tone: "action" }),
        middle.line(0.55, -0.29, 3.28, -0.29, {
          part: "below",
          tone: "action",
        }),
        head(...middle.at(1.7, -0.29), 180, { part: "below", tone: "action" }),
        middle.arc(0, 0, 0.62, 28, 332, { part: "big", tone: "action" }),
        middle.cross(-1.8, 0, { part: "pole" }),
        text(...middle.at(-1.8, -0.6), "−1", { part: "pole" }),
        text(...middle.at(1.9, 0.85), "angle 0", {
          part: "above",
          tone: "action",
        }),
        text(...middle.at(1.8, -0.9), "angle 2π", {
          part: "below",
          tone: "action",
        }),
      ],
    },
    which: {
      head: ["Integral", "Path"],
      rows: [
        ["$\\int_{-\\infty}^{\\infty}$ of a fraction in $x$", "half circle"],
        ["$\\int_0^{2\\pi}$ with $\\sin\\theta$, $\\cos\\theta$", "$|z| = 1$"],
        ["$\\sin x / x$", "half circle with a dent"],
        ["$x^{p-1}/(1 + x)$", "keyhole"],
      ],
    },
    write: {
      steps: [
        "Choose the path, and draw it",
        "Mark the poles inside, find their residues",
        "$\\oint = 2\\pi i \\sum \\text{Res}$",
        "Say why the big arc gives 0",
        "Take the half, or the imaginary part",
      ],
    },
  },
  scenes: [
    {
      id: "close",
      title: "Close the path",
      lines: [
        {
          say: "Here is a real integral that is hard to do by hand. It runs along the real axis. But residues need a closed path.",
          cue: "half:line",
          formula: "\\int_{-\\infty}^{\\infty} \\dfrac{dx}{(x^2 + 1)(x^2 + 4)}",
        },
        {
          say: "So go back on a big half circle, with the radius R. On it, f is about one over R to the four, and the arc is only pi R long.",
          text: "So go back on a big half circle, with the radius $R$. On it, $f$ is about $1/R^4$, and the arc is only $\\pi R$ long.",
          cue: "half:arc,line",
          formula: "\\pi R \\cdot \\dfrac{1}{R^4} \\to 0",
        },
        {
          say: "So the arc gives nothing, and only the real integral is left. It is two pi i times the residues above the axis.",
          text: "So the arc gives nothing, and only the real integral is left. It is $2\\pi i$ times the residues above the axis.",
          cue: "half:up,line,arc",
          formula:
            "\\int_{-\\infty}^{\\infty} f\\,dx = 2\\pi i \\sum \\text{Res}",
        },
        {
          say: "The poles above are i and two i. Find both residues, and add them.",
          text: "The poles above are $i$ and $2i$. Find both residues, and add them.",
          cue: "above:3",
        },
        {
          say: "The function is even. So from zero to infinity, you get half of it.",
          cue: "above:4",
        },
        {
          say: "With one plus z to the n in the bottom, there is a short cut. At a pole a, the residue is minus a over n.",
          text: "With $1 + z^n$ in the bottom, there is a short cut. At a pole $a$, the residue is $-a/n$.",
          cue: "eight:up",
          formula: "\\dfrac{1}{n a^{n-1}} = \\dfrac{a}{n a^n} = -\\dfrac an",
        },
      ],
      stop: {
        question:
          "Which poles do you need for $\\displaystyle\\int_{-\\infty}^{\\infty} \\dfrac{dx}{x^2 + 9}$?",
        choices: ["$3i$ and $-3i$", "Only $3i$", "Only $-3i$", "3 and −3"],
        answer: 1,
        because:
          "The half circle lies above the axis, so only $3i$ is inside. With both poles, the residues would cancel, and you would get 0.",
      },
    },
    {
      id: "turn",
      title: "A full turn",
      lines: [
        {
          say: "An integral over theta from zero to two pi is easier. Put z as e to the i theta. Then z runs once around the unit circle.",
          text: "An integral over $\\theta$ from 0 to $2\\pi$ is easier. Put $z = e^{i\\theta}$. Then $z$ runs once around the unit circle.",
          cue: "turn:circle,point",
          formula: "\\int_0^{2\\pi} \\dfrac{d\\theta}{5 + 3\\cos\\theta}",
        },
        {
          say: "Cosine becomes half of z plus one over z, and d theta becomes d z over i z.",
          text: "Cosine becomes half of $z + 1/z$, and $d\\theta$ becomes $dz/(iz)$.",
          cue: "swap:1",
        },
        {
          say: "Clean up, and solve the bottom. Of the two poles, only minus one third is inside.",
          text: "Clean up, and solve the bottom. Of the two poles, only $-1/3$ is inside.",
          cue: "swap:3",
        },
        {
          say: "Differentiate the bottom for its residue, and multiply by two pi i.",
          text: "Differentiate the bottom for its residue, and multiply by $2\\pi i$.",
          cue: "swap:5",
        },
        {
          say: "If cosine three theta stands on top, write z cubed there, and take the real part at the end.",
          text: "If $\\cos 3\\theta$ stands on top, write $z^3$ there, and take the real part at the end.",
          cue: "turn:circle,point",
          formula: "\\cos 3\\theta = \\text{Re}\\,z^3",
        },
      ],
      stop: {
        question: "$z = e^{i\\theta}$. What is $\\sin\\theta$?",
        choices: [
          "$\\dfrac12\\left(z + \\dfrac1z\\right)$",
          "$\\dfrac12\\left(z - \\dfrac1z\\right)$",
          "$\\dfrac{1}{2i}\\left(z - \\dfrac1z\\right)$",
          "$\\dfrac{1}{iz}$",
        ],
        answer: 2,
        because:
          "$z - 1/z = e^{i\\theta} - e^{-i\\theta} = 2i\\sin\\theta$. So divide by $2i$. Without the $i$, the result would be imaginary.",
      },
    },
    {
      id: "special",
      title: "Two special paths",
      lines: [
        {
          say: "For sine x over x, use e to the i z over z. On the big arc, sine itself gets huge, but e to the i z dies out.",
          text: "For $\\sin x/x$, use $e^{iz}/z$. On the big arc, $\\sin z$ itself gets huge, but $e^{iz}$ dies out.",
          cue: "dent:arc,line",
          formula: "\\int_0^{\\infty} \\dfrac{\\sin x}{x}\\,dx",
        },
        {
          say: "Now zero is a pole on the road. Go over it in a tiny half circle. It turns clockwise, so it gives minus pi i.",
          text: "Now 0 is a pole on the road. Go over it in a tiny half circle. It turns clockwise, so it gives $-\\pi i$.",
          cue: "dent:dent",
        },
        {
          say: "No pole is inside. So the real axis has to give plus pi i. Take the imaginary part, and half of it.",
          text: "No pole is inside. So the real axis has to give $+\\pi i$. Take the imaginary part, and half of it.",
          cue: "dent:line,dent,arc",
          formula:
            "\\int_0^{\\infty} \\dfrac{\\sin x}{x}\\,dx = \\dfrac{\\pi}{2}",
        },
        {
          say: "A power like x to the p minus one has a branch point at zero. So cut the plane, and walk around the cut. It looks like a keyhole.",
          text: "A power like $x^{p-1}$ has a branch point at 0. So cut the plane, and walk around the cut. It looks like a keyhole.",
          cue: "key",
          formula:
            "\\int_0^{\\infty} \\dfrac{x^{p-1}}{1 + x}\\,dx, \\quad 0 < p < 1",
        },
        {
          say: "Below the cut the angle is two pi bigger, so the straight parts don't cancel. Both circles give nothing. With the pole at minus one, you get this.",
          text: "Below the cut the angle is $2\\pi$ bigger, so the straight parts don’t cancel. Both circles give nothing. With the pole at $-1$, you get this.",
          cue: "key:above,below,pole",
          formula: "(1 - e^{2\\pi i p})\\,I = 2\\pi i\\,e^{i\\pi(p-1)}",
        },
        {
          say: "Solve it for I. The answer is pi over the sine of p pi.",
          text: "Solve it for $I$. The answer is $\\pi/\\sin p\\pi$.",
          cue: "key:above,below,pole",
          formula: "I = \\dfrac{\\pi}{\\sin p\\pi}",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "The form of the integral tells you the path. These four are enough.",
          cue: "which:4",
        },
        {
          say: "Draw the path first. It earns a mark, and it shows which poles you need.",
          cue: "write:2",
        },
        {
          say: "Then use the residue theorem, and say why the big arc gives nothing.",
          cue: "write:4",
        },
        {
          say: "At the end, look at the limits again. You may need only half.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const a = rand.of([2, 4, 5]);
    const [p, q, root] = rand.of([
      [5, 4, 3],
      [13, 5, 12],
      [10, 6, 8],
      [10, 8, 6],
    ]);
    const [name, power] = rand.of([
      ["\\frac12", 1 / 2],
      ["\\frac13", 1 / 3],
      ["\\frac14", 1 / 4],
      ["\\frac16", 1 / 6],
    ] as const);
    const keyhole = Math.PI / Math.sin(power * Math.PI);
    return [
      number(
        `How big is $\\displaystyle\\int_{-\\infty}^{\\infty} \\dfrac{dx}{x^2 + ${a * a}}$? Give a decimal number.`,
        Math.PI / a,
        "",
        `Only $${a}i$ is above the axis. Its residue is $\\dfrac{1}{${2 * a}i}$, so the integral is $\\dfrac{2\\pi i}{${2 * a}i} = \\dfrac{\\pi}{${a}} = ${tidy(Math.PI / a, 3)}$.`,
      ),
      sort(
        rand,
        "Which path fits?",
        {
          "Half circle": [
            "$\\displaystyle\\int_0^{\\infty} \\dfrac{dx}{1 + x^4}$",
            "$\\displaystyle\\int_{-\\infty}^{\\infty} \\dfrac{x^2\\,dx}{(x^2 + 1)^2}$",
          ],
          "Unit circle": [
            "$\\displaystyle\\int_0^{2\\pi} \\dfrac{d\\theta}{2 + \\sin\\theta}$",
            "$\\displaystyle\\int_0^{2\\pi} \\dfrac{\\cos 2\\theta\\,d\\theta}{5 - 3\\cos\\theta}$",
          ],
          Keyhole: [
            "$\\displaystyle\\int_0^{\\infty} \\dfrac{dx}{\\sqrt x\\,(1 + x)}$",
          ],
        },
        "Look at the limits first. A full turn of $\\theta$ is the unit circle. A root of $x$ needs a cut, so it is the keyhole.",
      ),
      number(
        `How big is $\\displaystyle\\int_0^{2\\pi} \\dfrac{d\\theta}{${p} + ${q}\\cos\\theta}$? Give a decimal number.`,
        (2 * Math.PI) / root,
        "",
        `With $z = e^{i\\theta}$, one pole is inside, and the result is $\\dfrac{2\\pi}{\\sqrt{${p}^2 - ${q}^2}} = \\dfrac{2\\pi}{${root}} = ${tidy((2 * Math.PI) / root, 3)}$.`,
      ),
      order(
        rand,
        "Evaluate $\\displaystyle\\int_{-\\infty}^{\\infty} f(x)\\,dx$ with residues. What comes first?",
        [
          "Close the real axis with a big half circle",
          "Find the poles above the axis",
          "Add their residues, and multiply by $2\\pi i$",
          "Let $R \\to \\infty$: the arc gives 0, and only the real integral is left",
        ],
        "The path decides which poles count. The residue theorem gives the whole closed path. Only then you take the arc away.",
      ),
      choice(
        rand,
        "Why do we use $e^{iz}/z$ and not $\\sin z/z$ for $\\displaystyle\\int_0^{\\infty} \\dfrac{\\sin x}{x}\\,dx$?",
        [
          "On the big arc $\\sin z$ grows, but $e^{iz}$ dies out",
          "$\\sin z/z$ has a pole at zero",
          "$\\sin z$ is not analytic",
          "$e^{iz}/z$ has no pole at zero",
        ],
        "$\\sin z$ contains $e^{-iz}$, and that gets huge above the axis. $\\sin z/z$ has no pole at all, so residues would not help.",
      ),
      number(
        `How big is $\\displaystyle\\int_0^{\\infty} \\dfrac{x^{p-1}}{1 + x}\\,dx$ for $p = ${name}$? Give a decimal number.`,
        keyhole,
        "",
        `The keyhole gives $\\dfrac{\\pi}{\\sin p\\pi}$. Here $\\sin ${tidy(180 * power)}° = ${tidy(Math.sin(power * Math.PI), 3)}$, so the result is ${tidy(keyhole)}.`,
      ),
    ];
  },
  written: [
    (rand) => {
      const [a, b] = rand.of([
        [1, 3],
        [2, 3],
        [1, 4],
      ]);
      const first = `\\dfrac{1}{${2 * a}i \\cdot ${b * b - a * a}}`;
      const second = `\\dfrac{1}{${2 * b}i \\cdot (${a * a - b * b})}`;
      return {
        ask: `Evaluate $\\displaystyle\\int_0^{\\infty} \\frac{dx}{(x^2 + ${a * a})(x^2 + ${b * b})}$ by contour integration.`,
        guide: [
          [
            1,
            "Path: the real axis from $-R$ to $R$ and a half circle above it",
          ],
          [1, `Poles inside: $${a === 1 ? "" : a}i$ and $${b}i$, both simple`],
          [
            2,
            `Residues: $${first}$ and $${second}$. Their sum is $\\dfrac{1}{${2 * a * b * (a + b)}i}$`,
          ],
          [
            1,
            "On the arc $|f| \\approx 1/R^4$ and the length is $\\pi R$, so its part goes to 0",
          ],
          [
            1,
            `$\\displaystyle\\int_{-\\infty}^{\\infty} = \\dfrac{\\pi}{${a * b * (a + b)}}$. The function is even, so the answer is $\\dfrac{\\pi}{${2 * a * b * (a + b)}}$`,
          ],
        ],
        figure: {
          label:
            "The real axis, closed by a big half circle above it, with two poles inside.",
          draw: [
            upper.axes,
            upper.line(-4.6, 0, 4.6, 0, { tone: "action" }),
            head(...upper.at(2.6, 0), 0, { tone: "action" }),
            upper.arc(0, 0, 4.6, 0, 180, { tone: "action" }),
            head(...upper.at(...cis(4.6, 48)), 138, { tone: "action" }),
            text(...upper.at(4.7, -0.55), "R"),
            text(...upper.at(-4.7, -0.55), "−R"),
            upper.cross(0, a),
            upper.cross(0, b),
            text(...upper.at(0.6, a), a === 1 ? "i" : `${a}i`),
            text(...upper.at(0.6, b), `${b}i`),
          ],
        },
      };
    },
    () => ({
      ask: "Evaluate $\\displaystyle\\int_0^{2\\pi} \\frac{d\\theta}{5 - 4\\sin\\theta}$ by contour integration.",
      guide: [
        [
          1,
          "$z = e^{i\\theta}$, so $\\sin\\theta = \\dfrac{1}{2i}\\left(z - \\dfrac1z\\right)$ and $d\\theta = \\dfrac{dz}{iz}$",
        ],
        [
          1,
          "The integral becomes $\\displaystyle\\oint_{|z| = 1} \\frac{-dz}{2z^2 - 5iz - 2}$",
        ],
        [
          1,
          "$2z^2 - 5iz - 2 = 0$ gives $z = \\dfrac i2$ (inside) and $z = 2i$ (outside)",
        ],
        [
          1,
          "Residue at $\\dfrac i2$: $\\dfrac{-1}{4z - 5i} = \\dfrac{-1}{-3i} = \\dfrac{1}{3i}$",
        ],
        [
          1,
          "The integral is $2\\pi i \\cdot \\dfrac{1}{3i} = \\dfrac{2\\pi}{3}$",
        ],
      ],
    }),
  ],
  past: {
    test: [],
    final: [
      "84c10397-cf28-498f-93c1-6970f821edea",
      "585df4c0-1481-4401-8516-b7563a218b94",
      "7568ff17-4d0d-443e-b508-f70de710e122",
      "0d143392-e1ef-45f4-816e-73398e91812c",
    ],
  },
};
export default lesson;

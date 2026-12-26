import { text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { plane, tidy } from "./parts";

const zones = plane({
  zero: [300, 210],
  unit: 62,
  left: 280,
  right: 350,
  up: 205,
  down: 200,
});
const size = (x: number, y: number) => Math.hypot(x, y);

const lesson: Lesson = {
  id: "taylor-laurent",
  course: "Math 2227",
  title: "Taylor and Laurent series, singular points",
  topics: ["Laurent’s theorem", "Singular points"],
  asked:
    "In all five finals from 2019 to 2023, for 4 to 6 marks each. Four times it was a Laurent series, twice the proof of Taylor’s theorem.",
  recap: "write",
  stages: {
    zones: {
      label:
        "Circles around zero go through the singular points one and three. They make three zones: the disc inside, the ring between them, and everything outside.",
      draw: [
        zones.hatch(
          (x, y) => size(x, y) < 0.97 && size(x + 0.35, y + 0.4) > 0.3,
          { part: "disc", tone: "action", only: true },
          18,
        ),
        zones.hatch(
          (x, y) =>
            size(x, y) > 1.03 &&
            size(x, y) < 2.97 &&
            size(x - 1.35, y + 0.45) > 0.32,
          { part: "ring", tone: "action", only: true },
          30,
        ),
        zones.axes,
        zones.circle(0, 0, 1, { part: "disc ring", dashed: true }),
        zones.circle(0, 0, 3, { part: "ring", dashed: true }),
        zones.circle(0, 0, 2, { part: "path", tone: "action", only: true }),
        zones.circle(0, 0, 2, { part: "path", moves: true, only: true }),
        zones.cross(1, 0, { part: "bad" }),
        zones.cross(3, 0, { part: "bad" }),
        text(...zones.at(1.35, -0.45), "1", { part: "bad" }),
        text(...zones.at(3.35, -0.45), "3", { part: "bad" }),
        zones.dot(0, 0, { part: "centre" }),
        text(...zones.at(-0.35, -0.4), "0", { part: "centre" }),
      ],
    },
    trick: {
      head: ["Where", "Write $\\dfrac{1}{z - a}$ like this"],
      rows: [
        ["$|z| < |a|$", "$-\\dfrac1a \\cdot \\dfrac{1}{1 - z/a}$"],
        ["$|z| > |a|$", "$\\dfrac1z \\cdot \\dfrac{1}{1 - a/z}$"],
      ],
    },
    example: {
      steps: [
        "$f = \\dfrac12\\left(\\dfrac{1}{z - 3} - \\dfrac{1}{z - 1}\\right)$",
        "$|z| < 3$: $\\;\\dfrac{1}{z - 3} = -\\dfrac13 - \\dfrac{z}{9} - \\ldots$",
        "$|z| > 1$: $\\;\\dfrac{1}{z - 1} = \\dfrac1z + \\dfrac1{z^2} + \\ldots$",
        "$f = -\\dfrac{1}{2z} - \\dfrac{1}{2z^2} - \\dfrac16 - \\dfrac{z}{18} - \\ldots$",
      ],
    },
    proof: {
      steps: [
        "$f(z) = \\dfrac{1}{2\\pi i}\\displaystyle\\oint \\dfrac{f(w)}{w - z}\\,dw$",
        "$\\dfrac{1}{w - z} = \\dfrac{1}{w - a} \\cdot \\dfrac{1}{1 - q}$",
        "$q = \\dfrac{z - a}{w - a}$: use $1 + q + q^2 + \\ldots$",
        "$\\displaystyle\\oint \\dfrac{f(w)}{(w - a)^{n+1}}\\,dw = \\dfrac{2\\pi i}{n!}f^{(n)}(a)$",
      ],
    },
    kinds: {
      head: ["Kind", "Negative powers", "Example at 0"],
      rows: [
        ["Removable", "none", "$\\dfrac{\\sin z}{z}$"],
        ["Pole of order $m$", "stop at $z^{-m}$", "$\\dfrac{\\cos z}{z^3}$"],
        ["Essential", "never stop", "$e^{1/z}$"],
        ["Branch point", "several values", "$\\sqrt z$"],
      ],
    },
    write: {
      steps: [
        "Split $f$ with partial fractions",
        "Each singular point $a$: is $|z| < |a|$ or $|z| > |a|$?",
        "Take out the bigger, use $1 + q + q^2 \\ldots$",
        "Another centre $c$: $u = z - c$",
        "Taylor: $a_n = f^{(n)}(a)/n!$, proof with $q = \\frac{z - a}{w - a}$",
        "Kind: count the negative powers",
      ],
    },
  },
  scenes: [
    {
      id: "zones",
      title: "How far a series reaches",
      lines: [
        {
          say: "A series writes a function with powers of z minus a. The point a is its centre. Here it is zero.",
          text: "A series writes a function with powers of $z - a$. The point $a$ is its centre. Here it is 0.",
          cue: "zones:centre",
          formula: "f(z) = \\sum a_n (z - a)^n",
        },
        {
          say: "This function breaks down at one and at three. A Taylor series works only as far as the nearest of them.",
          cue: "zones:disc,bad,centre",
          formula: "f(z) = \\dfrac{1}{(z - 1)(z - 3)}",
        },
        {
          say: "Between one and three there is a ring. There f is fine again, but we need another series: Laurent's.",
          text: "Between 1 and 3 there is a ring. There $f$ is fine again, but we need another series: Laurent’s.",
          cue: "zones:ring,bad,centre",
          formula: "1 < |z| < 3",
        },
        {
          say: "It has negative powers too. They come from the singular points inside the ring's hole.",
          cue: "zones:ring,bad,centre",
          formula: "f(z) = \\sum_{n = -\\infty}^{\\infty} a_n (z - a)^n",
        },
        {
          say: "Laurent's theorem also says what each number a n is: an integral around a circle in the ring.",
          text: "Laurent’s theorem also says what each number $a_n$ is: an integral around a circle in the ring.",
          cue: "zones:path,ring,centre",
          formula:
            "a_n = \\dfrac{1}{2\\pi i}\\oint \\dfrac{f(w)}{(w - a)^{n+1}}\\,dw",
        },
      ],
      stop: {
        question:
          "$f$ breaks down at $2i$ and at $-3$. How far does its Taylor series around 0 reach?",
        choices: ["$|z| < 3$", "$|z| < 2$", "$|z| < 5$", "$2 < |z| < 3$"],
        answer: 1,
        because:
          "The nearest singular point sets the limit. $2i$ has the distance 2 from the centre, and it counts just like a real one.",
      },
    },
    {
      id: "trick",
      title: "One trick for all",
      lines: [
        {
          say: "All of these series come from one that you know, the geometric series. It only needs a q whose size is below one.",
          text: "All of these series come from one that you know, the geometric series. It only needs a $q$ whose size is below 1.",
          cue: "trick",
          formula: "\\dfrac{1}{1 - q} = 1 + q + q^2 + \\ldots",
        },
        {
          say: "So look which one is bigger, z or a. If a is bigger, take a out. You get the powers one, z, z squared, and so on.",
          text: "So look which one is bigger, $z$ or $a$. If $a$ is bigger, take $a$ out. You get the powers $1, z, z^2$, and so on.",
          cue: "trick:1",
        },
        {
          say: "If z is bigger, take z out. Then a over z is small, and you get negative powers.",
          text: "If $z$ is bigger, take $z$ out. Then $a/z$ is small, and you get negative powers.",
          cue: "trick:2",
        },
      ],
    },
    {
      id: "ring",
      title: "The series in the ring",
      lines: [
        {
          say: "Now let's do the ring. First split the function with partial fractions.",
          cue: "example:1",
          formula: "f = \\dfrac{1}{(z - 1)(z - 3)}",
        },
        {
          say: "Three is bigger than z in this ring. So take three out.",
          text: "3 is bigger than $|z|$ in this ring. So take 3 out.",
          cue: "example:2",
          formula: "1 < |z| < 3",
        },
        {
          say: "One is smaller than z. So take z out.",
          text: "1 is smaller than $|z|$. So take $z$ out.",
          cue: "example:3",
        },
        {
          say: "Put both together, and don't forget the half. This is the Laurent series.",
          cue: "example:4",
        },
        {
          say: "If the ring has another centre c, call z minus c by a new letter u. Then do the same with u.",
          text: "If the ring has another centre $c$, call $z - c$ by a new letter $u$. Then do the same with $u$.",
          cue: "example:4",
          formula: "u = z - c, \\quad z - a = u - (a - c)",
        },
      ],
      stop: {
        question:
          "Now $|z| > 3$. Which form of $\\dfrac{1}{z - 3}$ gives a series that works?",
        choices: [
          "$-\\dfrac13 \\cdot \\dfrac{1}{1 - z/3}$",
          "$\\dfrac1z \\cdot \\dfrac{1}{1 - 3/z}$",
          "$\\dfrac1z \\cdot \\dfrac{1}{1 - z/3}$",
          "$\\dfrac13 \\cdot \\dfrac{1}{1 - 3/z}$",
        ],
        answer: 1,
        because:
          "Now $z$ is the bigger one, so it comes out. $|q| = 3/|z|$ is below 1, and the series works. The first form is right too, but there $|z/3|$ is above 1.",
      },
    },
    {
      id: "proof",
      title: "Why Taylor’s series is true",
      lines: [
        {
          say: "The proof uses the same trick. Start with Cauchy's integral formula, where w runs on a circle around a.",
          text: "The proof uses the same trick. Start with Cauchy’s integral formula, where $w$ runs on a circle around $a$.",
          cue: "proof:1",
        },
        {
          say: "The point z lies inside, so w minus a is the bigger one. Take it out. What is left is one over one minus q.",
          text: "The point $z$ lies inside, so $w - a$ is the bigger one. Take it out. What is left is $1/(1 - q)$.",
          cue: "proof:3",
        },
        {
          say: "Integrate every term. By Cauchy's formula each integral is a derivative of f, and that gives Taylor's coefficients.",
          text: "Integrate every term. By Cauchy’s formula each integral is a derivative of $f$, and that gives Taylor’s coefficients.",
          cue: "proof:4",
          formula: "a_n = \\dfrac{f^{(n)}(a)}{n!}",
        },
      ],
    },
    {
      id: "kinds",
      title: "Kinds of singular points",
      lines: [
        {
          say: "The negative powers also tell you the kind of a singular point. With none, it is removable. If they stop at the power m, it is a pole.",
          text: "The negative powers also tell you the kind of a singular point. With none, it is removable. If they stop at the power $m$, it is a pole.",
          cue: "kinds:2",
        },
        {
          say: "If they never stop, it is essential. A branch point is another thing. There f has several values.",
          text: "If they never stop, it is essential. A branch point is another thing. There $f$ has several values.",
          cue: "kinds:4",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Split the function. Then ask for each singular point if z is closer to the centre, or further away.",
          text: "Split the function. Then ask for each singular point if $z$ is closer to the centre, or further away.",
          cue: "write:2",
        },
        {
          say: "Take the bigger one out, and write down three or four terms of the geometric series.",
          cue: "write:3",
        },
        {
          say: "Another centre? Change to u first.",
          text: "Another centre? Change to $u$ first.",
          cue: "write:4",
        },
        {
          say: "For Taylor's theorem, go from Cauchy's formula to q, and integrate the terms.",
          text: "For Taylor’s theorem, go from Cauchy’s formula to $q$, and integrate the terms.",
          cue: "write:5",
        },
        {
          say: "For the kinds, count the negative powers, and give one example each.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const [point, far] = rand.of([
      ["3 + 4i", 5],
      ["-6 + 8i", 10],
      ["5 - 12i", 13],
    ] as const);
    const b = rand.of([2, 4, 5]);
    const a = rand.of([2, 3, 4]);
    return [
      number(
        `The only singular point of $f$ is $${point}$. How far does its Taylor series around 0 reach? Give the radius.`,
        far,
        "",
        `The series reaches to the nearest singular point. Its distance from 0 is $|${point}| = ${far}$.`,
      ),
      number(
        `Expand $\\dfrac{1}{z - ${a}}$ for $|z| > ${a}$. Which number stands in front of $\\dfrac{1}{z^3}$?`,
        a * a,
        "",
        `$\\dfrac1z\\left(1 + \\dfrac{${a}}{z} + \\dfrac{${a * a}}{z^2} + \\ldots\\right)$. The third term is $\\dfrac{${a * a}}{z^3}$.`,
      ),
      number(
        `$f = \\dfrac{1}{(z - 1)(z - ${b})}$ in the ring $1 < |z| < ${b}$. What is the term without $z$?`,
        -1 / (b * (b - 1)),
        "",
        `$f = ${b === 2 ? "" : `\\dfrac{1}{${b - 1}}`}\\left(\\dfrac{1}{z - ${b}} - \\dfrac{1}{z - 1}\\right)$. In this ring only $\\dfrac{1}{z - ${b}}$ has such a term, $-\\dfrac1${b}$. So it is $-\\dfrac{1}{${b * (b - 1)}} = ${tidy(-1 / (b * (b - 1)), 3)}$.`,
      ),
      choice(
        rand,
        "You want $\\dfrac{1}{(z - 1)(z - 4)}$ in the ring $1 < |z| < 4$. Which powers will be there?",
        [
          "All powers, positive and negative",
          "Only positive powers",
          "Only negative powers",
          "Negative powers down to $z^{-1}$ only",
        ],
        "The point 4 lies outside the ring and gives positive powers. The point 1 lies inside the hole and gives negative ones, without an end.",
      ),
      sort(
        rand,
        "What kind of singular point is $z = 0$?",
        {
          Removable: ["$\\dfrac{\\sin z}{z}$", "$\\dfrac{1 - \\cos z}{z^2}$"],
          Pole: ["$\\dfrac{\\cos z}{z}$", "$\\dfrac{e^z}{z^2}$"],
          Essential: ["$e^{1/z}$", "$\\sin\\dfrac1z$"],
        },
        "Write the series of the top, and divide. $\\sin z$ starts with $z$, and $1 - \\cos z$ starts with $z^2/2$, so nothing negative is left.",
      ),
      order(
        rand,
        "Prove Taylor’s theorem. What comes first?",
        [
          "Write $f(z)$ with Cauchy’s integral formula",
          "Take $w - a$ out of $w - z$",
          "Use the geometric series with $q = \\dfrac{z - a}{w - a}$",
          "Integrate each term, and get $f^{(n)}(a)/n!$",
        ],
        "The series is allowed because $z$ is closer to $a$ than $w$ is, so $|q| < 1$.",
      ),
    ];
  },
  written: [
    (rand) => {
      const [p, q] = rand.of([
        [1, 4],
        [2, 3],
        [2, 5],
      ]);
      const d = q - p;
      const front = d === 1 ? "" : `\\dfrac1${d}`;
      return {
        ask: `Expand $f(z) = \\dfrac{1}{(z + ${p})(z + ${q})}$ in a Laurent series that is valid for (a) $${p} < |z| < ${q}$ and (b) $|z| > ${q}$.`,
        guide: [
          [
            1,
            `$f = ${front}\\left(\\dfrac{1}{z + ${p}} - \\dfrac{1}{z + ${q}}\\right)$`,
          ],
          [
            1,
            `$|z| > ${p}$: $\\dfrac{1}{z + ${p}} = \\dfrac1z - \\dfrac{${p}}{z^2} + \\dfrac{${p * p}}{z^3} - \\ldots$`,
          ],
          [
            1,
            `$|z| < ${q}$: $\\dfrac{1}{z + ${q}} = \\dfrac1${q} - \\dfrac{z}{${q * q}} + \\dfrac{z^2}{${q ** 3}} - \\ldots$`,
          ],
          [
            1,
            `(a) $f = ${front}\\left(\\ldots - \\dfrac{${p}}{z^2} + \\dfrac1z - \\dfrac1${q} + \\dfrac{z}{${q * q}} - \\ldots\\right)$`,
          ],
          [
            2,
            `(b) $|z| > ${q}$: $\\dfrac{1}{z + ${q}} = \\dfrac1z - \\dfrac{${q}}{z^2} + \\dfrac{${q * q}}{z^3} - \\ldots$, so $f = \\dfrac{1}{z^2} - \\dfrac{${p + q}}{z^3} + \\ldots$`,
          ],
        ],
      };
    },
    () => ({
      ask: "State Taylor’s theorem for a function that is analytic inside a circle around $a$, and prove it.",
      guide: [
        [
          1,
          "$f(z) = f(a) + f'(a)(z - a) + \\dfrac{f''(a)}{2!}(z - a)^2 + \\ldots$ for every $z$ inside the circle",
        ],
        [
          1,
          "Cauchy’s formula: $f(z) = \\displaystyle\\frac{1}{2\\pi i}\\oint \\frac{f(w)}{w - z}\\,dw$, with $w$ on a circle around $a$ that has $z$ inside",
        ],
        [
          1,
          "$\\dfrac{1}{w - z} = \\dfrac{1}{w - a} \\cdot \\dfrac{1}{1 - q}$ with $q = \\dfrac{z - a}{w - a}$ and $|q| < 1$",
        ],
        [
          1,
          "$\\dfrac{1}{1 - q} = 1 + q + \\ldots + q^{n-1} + \\dfrac{q^n}{1 - q}$. The integral of the last part goes to 0 for $n \\to \\infty$",
        ],
        [
          1,
          "Each term gives $\\displaystyle\\frac{(z - a)^n}{2\\pi i}\\oint \\frac{f(w)}{(w - a)^{n+1}}\\,dw = \\frac{f^{(n)}(a)}{n!}(z - a)^n$",
        ],
      ],
    }),
  ],
  past: {
    test: ["3a94564d-342e-4bd9-ad42-32a9e7b6ceea"],
    final: [
      "5ea833d5-41b3-443a-bb74-fc974384e6d4",
      "3a94564d-342e-4bd9-ad42-32a9e7b6ceea",
      "eef8d478-8a6a-4ae8-b32c-c7160f2f57b6",
      "54259cbc-75a3-446d-9fe6-3316dee98bbf",
      "bcbffc2c-a942-4940-8697-7a7ca3af5f3f",
      "8c21de18-3c95-4d7f-b599-4d6cbc306c53",
    ],
  },
};
export default lesson;

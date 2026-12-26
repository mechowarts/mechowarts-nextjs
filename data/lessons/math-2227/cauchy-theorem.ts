import { path, text, type Draw } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { head, plane, region, tidy } from "./parts";

const ways = plane({
  zero: [150, 340],
  unit: 270,
  left: 110,
  right: 430,
  up: 320,
  down: 60,
});
const small = plane({ zero: [340, 210], unit: 50 });
/** A small square loop with an arrow on each side. */
const loop = (x: number, y: number, half = 40): Draw => {
  const look = { part: "small", only: true };
  return [
    path(
      `M${x - half} ${y - half}h${2 * half}v${2 * half}h${-2 * half}z`,
      look,
    ),
    head(x + 6, y + half, 0, look),
    head(x + half, y - 6, 90, look),
    head(x - 6, y - half, 180, look),
    head(x - half, y + 6, 270, look),
  ];
};

const lesson: Lesson = {
  id: "cauchy-theorem",
  course: "Math 2227",
  title: "Line integrals and Cauchy’s theorem",
  topics: ["Line integral of a complex function", "Cauchy’s integral formula"],
  asked:
    "“State and prove Cauchy’s theorem” was in all five finals from 2019 to 2023, for 5 marks. Class tests ask for a line integral, for 8 marks.",
  recap: "write",
  stages: {
    ways: {
      label:
        "Two ways from zero to one plus i. One is the straight line y equals x. The other goes to the right first, and then up.",
      draw: [
        ways.axes,
        ways.line(0, 0, 1, 1, { part: "straight", tone: "action" }),
        head(...ways.at(0.55, 0.55), 45, { part: "straight", tone: "action" }),
        ways.line(0, 0, 1, 0, { part: "corner", tone: "action" }),
        ways.line(1, 0, 1, 1, { part: "corner", tone: "action" }),
        head(...ways.at(0.55, 0), 0, { part: "corner", tone: "action" }),
        head(...ways.at(1, 0.55), 90, { part: "corner", tone: "action" }),
        ways.dot(0, 0),
        ways.dot(1, 1),
        text(...ways.at(1.17, 1.05), "1 + i"),
        text(...ways.at(0.36, 0.55), "A", {
          part: "straight",
          tone: "action",
        }),
        text(...ways.at(1.1, 0.45), "B", { part: "corner", tone: "action" }),
        text(...ways.at(-0.07, -0.1), "0"),
      ],
    },
    straight: {
      steps: [
        "On the line $y = x$: $z = x + ix$",
        "$dz = (1 + i)\\,dx$",
        "$\\displaystyle\\int_0^1 x(1 + i)\\,dx = \\dfrac{1 + i}{2}$",
      ],
    },
    corner: {
      steps: [
        "To the right: $z = x$, $dz = dx$",
        "$\\displaystyle\\int_0^1 x\\,dx = \\dfrac12$",
        "Up: $x = 1$ and $dz = i\\,dy$",
        "$\\displaystyle\\int_0^1 1 \\cdot i\\,dy = i$",
        "Together: $\\dfrac12 + i$",
      ],
    },
    loop: {
      label:
        "A closed curve C around a region. Inside, small loops lie side by side. Where two of them touch, their arrows go against each other.",
      draw: [
        region({ part: "edge", tone: "action" }),
        region({ part: "edge", moves: true }),
        text(600, 85, "C", { part: "edge", tone: "action" }),
        [235, 339, 443].map((x) => [loop(x, 158), loop(x, 262)]),
      ],
    },
    proof: {
      steps: [
        "$f\\,dz = (u + iv)(dx + i\\,dy)$",
        "$\\oint (u\\,dx - v\\,dy) + i\\oint (v\\,dx + u\\,dy)$",
        "Green: $\\oint P\\,dx + Q\\,dy$ becomes $\\iint (Q_x - P_y)\\,dx\\,dy$",
        "First part: $\\iint (-v_x - u_y)\\,dx\\,dy = 0$",
        "Second part: $\\iint (u_x - v_y)\\,dx\\,dy = 0$",
      ],
    },
    hole: {
      label:
        "A closed curve C with the point a inside. A tiny circle around a cuts out the only point where the function breaks down.",
      draw: [
        region({ part: "edge", tone: "action" }),
        text(600, 85, "C", { part: "edge", tone: "action" }),
        small.cross(0, 0),
        text(...small.at(0.6, -0.45), "a"),
        small.circle(0, 0, 1.3, { part: "tiny", tone: "action" }),
        small.circle(0, 0, 1.3, { part: "tiny", moves: true }),
        text(...small.at(2.1, 0.8), "ε", { part: "tiny", tone: "action" }),
      ],
    },
    write: {
      steps: [
        "Line integral: path into $z$ and $dz$",
        "$f$ analytic in and on $C$: $\\oint_C f\\,dz = 0$",
        "Split $f\\,dz$ into two real integrals",
        "Green’s theorem turns each into $\\iint$",
        "Cauchy-Riemann makes both zero",
        "But with $a$ inside: $\\oint \\dfrac{dz}{z - a} = 2\\pi i$",
      ],
    },
  },
  scenes: [
    {
      id: "path",
      title: "Walk along a path",
      lines: [
        {
          say: "A line integral walks along a path, and adds up f times each small step d z. Let's take f as x, from zero to one plus i.",
          text: "A line integral walks along a path, and adds up $f$ times each small step $dz$. Let’s take $f = x$, from 0 to $1 + i$.",
          cue: "ways",
          formula: "\\int_C f(z)\\,dz",
        },
        {
          say: "On a path, x and y hang together. So write z and d z with one variable, and it becomes a normal integral.",
          text: "On a path, $x$ and $y$ hang together. So write $z$ and $dz$ with one variable, and it becomes a normal integral.",
          cue: "straight:3",
        },
        {
          say: "Now go around the corner. First only x changes, then only y.",
          text: "Now go around the corner. First only $x$ changes, then only $y$.",
          cue: "ways:corner",
        },
        {
          say: "The same start and the same end, but another answer. For this f, the path matters.",
          text: "The same start and the same end, but another answer. For this $f$, the path matters.",
          cue: "corner:5",
        },
        {
          say: "Now take z in place of x. Both ways give the same number, i. Why does the path no longer matter?",
          text: "Now take $z$ in place of $x$. Both ways give the same number, $i$. Why does the path no longer matter?",
          cue: "ways:straight,corner",
          formula: "\\int_0^{1+i} z\\,dz = \\dfrac{(1 + i)^2}{2} = i",
        },
      ],
      stop: {
        question: "On the piece that goes straight up, what is $dz$?",
        choices: ["$dy$", "$i\\,dy$", "$dx + dy$", "0, because $x$ stays"],
        answer: 1,
        because:
          "$dz = dx + i\\,dy$. On this piece $dx = 0$, so $i\\,dy$ is left. The $i$ is the part that students forget most.",
      },
    },
    {
      id: "theorem",
      title: "Out and back is zero",
      lines: [
        {
          say: "Because z is analytic, and x alone is not. If f is analytic on both ways and between them, they give the same.",
          text: "Because $z$ is analytic, and $x$ alone is not. If $f$ is analytic on both ways and between them, they give the same.",
          cue: "ways:straight,corner",
        },
        {
          say: "So go out one way, and back the other. The sum is zero. This is Cauchy's theorem.",
          cue: "loop:edge",
          formula: "\\oint_C f(z)\\,dz = 0",
        },
        {
          say: "It needs one thing: f has to be analytic at every point inside C and on C.",
          text: "It needs one thing: $f$ has to be analytic at every point inside $C$ and on $C$.",
          cue: "loop:edge",
        },
      ],
    },
    {
      id: "proof",
      title: "The proof",
      lines: [
        {
          say: "The proof uses Green's theorem. Fill the region with small loops. Where two of them touch, their arrows cancel, so only the edge is left.",
          cue: "loop:small,edge",
        },
        {
          say: "That is how a walk around the edge becomes a sum over the inside.",
          cue: "loop:small",
          formula:
            "\\begin{aligned}&\\textstyle\\oint P\\,dx + Q\\,dy\\\\&\\textstyle= \\iint (Q_x - P_y)\\,dx\\,dy\\end{aligned}",
        },
        {
          say: "First multiply out f times d z. You get two real integrals.",
          text: "First multiply out $f\\,dz$. You get two real integrals.",
          cue: "proof:2",
        },
        {
          say: "Then use Green's theorem on each of them. For that, the derivative of f has to be continuous.",
          text: "Then use Green's theorem on each of them. For that, $f'$ has to be continuous.",
          cue: "proof:3",
        },
        {
          say: "The Cauchy-Riemann equations make both brackets zero. So the whole integral is zero, and the proof is done.",
          cue: "proof:5",
          formula: "u_x = v_y \\qquad u_y = -v_x",
        },
      ],
      stop: {
        question: "Which of these is not zero around the circle $|z| = 1$?",
        choices: [
          "$\\oint \\dfrac{dz}{z - 3}$",
          "$\\oint e^z\\,dz$",
          "$\\oint \\dfrac{dz}{z}$",
          "$\\oint z^2\\,dz$",
        ],
        answer: 2,
        because:
          "$1/z$ breaks down at 0, which is inside. $1/(z - 3)$ breaks down at 3, and that is outside, so the theorem still works.",
      },
    },
    {
      id: "hole",
      title: "A hole in the region",
      lines: [
        {
          say: "What if f breaks down at one point a inside? Cut it out with a tiny circle. Between the two curves f is analytic, so both integrals are the same.",
          text: "What if $f$ breaks down at one point $a$ inside? Cut it out with a tiny circle. Between the two curves $f$ is analytic, so both integrals are the same.",
          cue: "hole:edge,tiny",
        },
        {
          say: "On the tiny circle, z minus a is epsilon times e to the i theta. Epsilon cancels, and two pi i is left.",
          text: "On the tiny circle, $z - a = \\varepsilon e^{i\\theta}$. The $\\varepsilon$ cancels, and $2\\pi i$ is left.",
          cue: "hole:tiny",
          formula:
            "\\oint \\dfrac{dz}{z - a} = \\int_0^{2\\pi} \\dfrac{i\\varepsilon e^{i\\theta}}{\\varepsilon e^{i\\theta}}\\,d\\theta = 2\\pi i",
        },
        {
          say: "That does not break Cauchy's theorem, because the function is not analytic at a.",
          text: "That does not break Cauchy’s theorem, because the function is not analytic at $a$.",
          cue: "hole:edge,tiny",
        },
        {
          say: "A region with a hole is called multiply connected. Without holes, every loop shrinks to a point, and it is simply connected.",
          cue: "hole:edge,tiny",
          formula: "",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "For a line integral, put the path into z and d z, one piece at a time.",
          text: "For a line integral, put the path into $z$ and $dz$, one piece at a time.",
          cue: "write:1",
        },
        {
          say: "For the theorem, first say what f has to be, and where.",
          text: "For the theorem, first say what $f$ has to be, and where.",
          cue: "write:2",
        },
        {
          say: "Then the proof: two real integrals, Green's theorem, and the Cauchy-Riemann equations.",
          cue: "write:5",
        },
        {
          say: "And if f breaks down at a point inside, the theorem is silent. For one over z minus a, you get two pi i.",
          text: "And if $f$ breaks down at a point inside, the theorem is silent. For $1/(z - a)$, you get $2\\pi i$.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const [a, b] = rand.of([
      [2, 1],
      [4, 1],
      [2, 3],
      [6, 2],
    ]);
    const [w, h] = rand.of([
      [2, 1],
      [3, 2],
      [4, 3],
    ]);
    const k = rand.of([3, 4, 5]);
    const far = rand.of([3, 4, 5]);
    return [
      number(
        `Integrate $f = x$ from 0 along the real axis to ${a}, and then straight up to $${a} + ${b === 1 ? "" : b}i$. How big is the real part of the result?`,
        (a * a) / 2,
        "",
        `The first piece gives $\\int_0^{${a}} x\\,dx = ${(a * a) / 2}$. On the second, $dz = i\\,dy$, so it only gives an imaginary part: $${a} \\times ${b}\\,i$.`,
      ),
      number(
        `Integrate $f = z$ from 0 along the real axis to ${a}, and then straight up to $${a} + ${b === 1 ? "" : b}i$. How big is the imaginary part?`,
        a * b,
        "",
        `$z$ is analytic, so only the ends count: $\\frac{(${a} + ${b === 1 ? "" : b}i)^2}{2} = ${tidy((a * a - b * b) / 2)} + ${a * b}i$.`,
      ),
      sort(
        rand,
        "Around the circle $|z| = 2$: does Cauchy’s theorem say that the integral is zero?",
        {
          "Yes, zero": [
            `$\\dfrac{e^z}{z - ${far}}$`,
            "$\\cos z$",
            "$z^3 - 4z$",
          ],
          "It does not apply": ["$\\dfrac{1}{z - 1}$", "$\\bar z$"],
        },
        `The point ${far} is outside the circle, so it does no harm. The point 1 is inside. And $\\bar z$ is not analytic anywhere.`,
      ),
      order(
        rand,
        "Prove Cauchy’s theorem. What comes first?",
        [
          "Write $f = u + iv$ and $dz = dx + i\\,dy$",
          "Multiply out, and get two real line integrals",
          "Turn both into double integrals with Green’s theorem",
          "Use $u_x = v_y$ and $u_y = -v_x$",
        ],
        "Each step prepares the next. Green’s theorem only works on real integrals, so you have to split first.",
      ),
      number(
        `Use Green’s theorem: $\\oint (y\\,dx + ${k}x\\,dy)$ around a rectangle that is ${w} wide and ${h} high, against the clock.`,
        (k - 1) * w * h,
        "",
        `$Q_x - P_y = ${k} - 1 = ${k - 1}$. Times the area $${w} \\times ${h} = ${w * h}$, this is ${(k - 1) * w * h}.`,
      ),
      choice(
        rand,
        "$\\oint \\dfrac{dz}{z - 1}$ around $|z| = 2$ is $2\\pi i$. Is Cauchy’s theorem wrong here?",
        [
          "No, $f$ is not analytic at $z = 1$ inside",
          "No, because the circle is too big",
          "Yes, a closed path has to give zero",
          "No, $f$ is not analytic on the circle",
        ],
        "The theorem asks for an analytic function at every point inside. One singular point is enough, and then it says nothing.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "State Cauchy’s theorem, and prove it with Green’s theorem.",
      guide: [
        [
          1,
          "$f(z)$ is analytic, with a continuous $f'(z)$, inside and on a simple closed curve $C$. Then $\\oint_C f(z)\\,dz = 0$",
        ],
        [
          1,
          "$\\oint f\\,dz = \\oint (u\\,dx - v\\,dy) + i\\oint (v\\,dx + u\\,dy)$",
        ],
        [
          1,
          "Green’s theorem: $\\oint (P\\,dx + Q\\,dy) = \\iint_R (Q_x - P_y)\\,dx\\,dy$",
        ],
        [
          1,
          "So $\\oint f\\,dz = \\iint_R (-v_x - u_y)\\,dx\\,dy + i\\iint_R (u_x - v_y)\\,dx\\,dy$",
        ],
        [1, "$u_x = v_y$ and $u_y = -v_x$, so both are zero"],
      ],
    }),
    () => ({
      ask: "Evaluate $\\displaystyle\\int_C (x + iy^2)\\,dz$ from $z = 0$ to $z = 1 + i$, (a) along the parabola $y = x^2$, and (b) along the straight line $y = x$. Why do the results differ?",
      guide: [
        [1, "(a) $y = x^2$, so $dz = (1 + 2ix)\\,dx$"],
        [
          2,
          "$\\int_0^1 (x + ix^4)(1 + 2ix)\\,dx = \\int_0^1 (x - 2x^5)\\,dx + i\\int_0^1 (x^4 + 2x^2)\\,dx = \\frac16 + \\frac{13}{15}i$",
        ],
        [1, "(b) $y = x$, so $dz = (1 + i)\\,dx$"],
        [
          2,
          "$(1 + i)\\int_0^1 (x + ix^2)\\,dx = (1 + i)\\left(\\frac12 + \\frac i3\\right) = \\frac16 + \\frac56 i$",
        ],
        [
          1,
          "$u = x$ and $v = y^2$ do not obey $u_x = v_y$, so $f$ is not analytic, and the path matters",
        ],
      ],
    }),
  ],
  past: {
    test: [
      "1fc294b3-d887-494b-b44f-e41bee038cd6",
      "aaddf92e-d4ea-44c3-9ebe-819402ff77da",
      "c3a49a3c-30b7-4594-a87c-d4c0c24a0850",
      "163a58e2-25e4-4f33-9d62-fce3f35871f5",
    ],
    final: [
      "a7841441-efeb-42af-a7ec-8a1e2345d764",
      "2f153df5-caac-4d35-9b99-c6f83399c73f",
    ],
  },
};
export default lesson;

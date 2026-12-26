import {
  circle,
  dot,
  graph,
  line,
  path,
  placeIn,
  text,
  type Graph,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { tidy } from "./parts";

const well: Graph = {
  at: [115, 70, 515, 290],
  x: [0, 4.4],
  y: [-1.65, 0.2],
  xName: "r",
};
const inWell = placeIn(well);
const shell = (r: number) => (r < 1 ? -1 : -1 / r);
const full = (r: number) => (r < 1 ? -(3 - r * r) / 2 : -1 / r);

const lesson: Lesson = {
  id: "gravitational-potential",
  course: "Math 2227",
  title: "Gravitational potential of a shell and a sphere",
  topics: ["gravitational potential due to spherical shell and sphere"],
  asked:
    "In the final of 2020 for a sphere, with 6 marks, and in the final of 2023 for a ring, with 5 marks.",
  recap: "write",
  stages: {
    far: {
      label:
        "The potential of a planet against the distance r. Far away it is nearly zero. Closer to the surface it falls deeper and deeper.",
      draw: [
        graph({
          ...well,
          curves: [{ f: (r) => -1 / r, from: 0.62, tone: "action" }],
        }),
        text(85, 45, "V"),
        text(520, 65, "far away: zero", { part: "far" }),
        dot(...inWell(3.4, -1 / 3.4), { part: "far" }),
        text(370, 285, "close: deep", { part: "near" }),
        dot(...inWell(0.8, -1 / 0.8), { part: "near" }),
      ],
    },
    rings: {
      label:
        "A thin shell with the centre O and the radius a, seen from the side. P lies outside on the right, at the distance r from O. A narrow ring of the shell lies at the angle phi. All of it has the same distance R from P.",
      draw: [
        circle(210, 220, 140, [], { part: "shell" }),
        dot(210, 220),
        text(185, 245, "O"),
        line(210, 220, 590, 220, { part: "r" }),
        dot(590, 220, { part: "p", tone: "action" }),
        text(615, 250, "P", { part: "p", tone: "action" }),
        text(450, 245, "r", { part: "r" }),
        path("M280 99V341M298 110V330", { part: "ring", tone: "action" }),
        text(290, 65, "ring", { part: "ring", tone: "action" }),
        line(210, 220, 289, 104, { part: "a" }),
        text(225, 145, "a", { part: "a" }),
        line(289, 104, 590, 220, { part: "distance", tone: "action" }),
        text(465, 145, "R", { part: "distance", tone: "action" }),
        path("M246 167A64 64 0 0 1 274 220", { part: "a" }),
        text(245, 199, "φ", { part: "a" }),
      ],
    },
    cut: {
      steps: [
        "Ring: ${dm = \\dfrac M2\\sin\\varphi\\,d\\varphi}$",
        "One distance: ${dV = -\\dfrac{G\\,dm}{R}}$",
        "${R^2 = r^2 + a^2 - 2ar\\cos\\varphi}$",
        "${R\\,dR = ar\\sin\\varphi\\,d\\varphi}$",
        "${dV = -\\dfrac{GM}{2ar}\\,dR}$",
      ],
    },
    limits: {
      head: ["Point", "$R$ runs", "$V$"],
      rows: [
        ["Outside", "${r - a}$ to ${r + a}$", "${-\\dfrac{GM}{r}}$"],
        ["Inside", "${a - r}$ to ${a + r}$", "${-\\dfrac{GM}{a}}$"],
      ],
    },
    curves: {
      label:
        "The potential against r. For the shell, it is flat up to the radius a, and then it rises to zero. For the full sphere, it is deeper inside, with a round bottom at the centre.",
      draw: [
        graph({
          ...well,
          yMarks: [[-1, "−GM/a"]],
          curves: [
            { f: shell, part: "shell", to: 1 },
            { f: shell, part: "out", from: 1 },
            { f: full, part: "full", to: 1, tone: "action" },
          ],
        }),
        line(...inWell(1, 0), ...inWell(1, -1.6), {
          tone: "soft",
          dashed: true,
        }),
        text(inWell(1, 0)[0], 72, "a"),
        text(85, 45, "V"),
        text(175, 200, "shell", { part: "shell" }),
        text(410, 250, "outside: the same", { part: "out" }),
        text(335, 340, "full sphere", { part: "full", tone: "action" }),
      ],
    },
    sphere: {
      steps: [
        "Below $r$, the mass is ${M\\dfrac{r^3}{a^3}}$: ${-\\dfrac{GMr^2}{a^3}}$",
        "Above, a shell $s$: ${dm = \\dfrac{3Ms^2}{a^3}ds}$",
        "It gives ${-\\dfrac{G\\,dm}{s} = -\\dfrac{3GM}{a^3}s\\,ds}$",
        "All from $r$ to $a$: ${-\\dfrac{3GM}{2a^3}(a^2 - r^2)}$",
        "Sum: ${V = -\\dfrac{GM}{2a^3}(3a^2 - r^2)}$",
      ],
    },
    write: {
      steps: [
        "Definition. For a point: ${V = -GM/r}$",
        "Sketch: $O$, $P$, a ring at $\\varphi$, and $R$",
        "Ring: ${dm = \\dfrac M2\\sin\\varphi\\,d\\varphi}$",
        "${R\\,dR = ar\\sin\\varphi\\,d\\varphi}$, so $\\varphi$ goes away",
        "Limits: outside or inside",
        "Full sphere: shells below and above $r$",
      ],
    },
  },
  scenes: [
    {
      id: "work",
      title: "Work for one kilogram",
      lines: [
        {
          say: "Gravity can do work. The potential V tells you how much work you need to bring one kilogram from far away to a point.",
          text: "Gravity can do work. The potential $V$ tells you how much work you need to bring one kilogram from far away to a point.",
          cue: "far:far,near",
        },
        {
          say: "Gravity pulls by itself, so you need less than nothing. That is why V is negative, and zero far away.",
          text: "Gravity pulls by itself, so you need less than nothing. That is why $V$ is negative, and zero far away.",
          cue: "far:far",
          formula: "V = -\\dfrac{GM}{r}",
        },
        {
          say: "The closer you come, the deeper it gets. The slope of this curve is the pull.",
          cue: "far:near",
          formula: "g = -\\dfrac{dV}{dr}",
        },
      ],
    },
    {
      id: "rings",
      title: "Cut the shell into rings",
      lines: [
        {
          say: "Now take a thin shell, like a hollow ball. Its parts lie at different distances from P. So how do you add them up?",
          text: "Now take a thin shell, like a hollow ball. Its parts lie at different distances from $P$. So how do you add them up?",
          cue: "rings:shell,p,r",
        },
        {
          say: "Cut it into narrow rings around the line from O to P. All of one ring has the same distance, R.",
          text: "Cut it into narrow rings around the line from $O$ to $P$. All of one ring has the same distance, $R$.",
          cue: "rings:ring,distance,p",
        },
        {
          say: "The mass of a ring follows from its area, compared with the whole shell.",
          cue: "cut:2",
          formula:
            "dm = M\\,\\dfrac{2\\pi a\\sin\\varphi \\cdot a\\,d\\varphi}{4\\pi a^2}",
        },
        {
          say: "R, r and a form a triangle, so use the cosine rule. Then differentiate it.",
          text: "$R$, $r$ and $a$ form a triangle, so use the cosine rule. Then differentiate it.",
          cue: "rings:a,r,distance",
          formula: "R^2 = r^2 + a^2 - 2ar\\cos\\varphi",
        },
        {
          say: "Look what happens. The sine cancels, and the angle is gone. Only d R is left, with a constant in front.",
          text: "Look what happens. The sine cancels, and the angle is gone. Only $dR$ is left, with a constant in front.",
          cue: "cut:5",
        },
      ],
    },
    {
      id: "limits",
      title: "Only the limits differ",
      lines: [
        {
          say: "So the integral is just the way that R runs. From outside, it runs over the whole width, two a.",
          text: "So the integral is just the way that $R$ runs. From outside, it runs over the whole width, $2a$.",
          cue: "limits:1",
          formula: "V = -\\dfrac{GM}{2ar}\\cdot 2a = -\\dfrac{GM}{r}",
        },
        {
          say: "That is the potential of a point. From outside, a shell acts as if all its mass sat in the centre.",
          cue: "curves:out",
          formula: "V = -\\dfrac{GM}{r}",
        },
        {
          say: "From inside, R runs over two r only. Now r cancels, and V is the same everywhere.",
          text: "From inside, $R$ runs over $2r$ only. Now $r$ cancels, and $V$ is the same everywhere.",
          cue: "limits:2",
          formula: "V = -\\dfrac{GM}{2ar}\\cdot 2r = -\\dfrac{GM}{a}",
        },
      ],
      stop: {
        question:
          "You float inside a hollow planet, close to its wall. What do you feel?",
        choices: [
          "A pull to the wall, because it is close",
          "A pull to the centre",
          "No pull at all",
          "The same pull as on the surface",
        ],
        answer: 2,
        because:
          "$V$ is constant inside, so its slope is zero. The near wall pulls strongly, but the far wall is much larger. Both cancel exactly.",
      },
    },
    {
      id: "sphere",
      title: "The full sphere, from inside",
      lines: [
        {
          say: "A full sphere is a set of shells, one in another. Take a point inside, at the distance r.",
          text: "A full sphere is a set of shells, one in another. Take a point inside, at the distance $r$.",
          cue: "curves:full",
          formula: "r < a",
        },
        {
          say: "The shells below you act as a point in the centre. Their mass goes with r cubed.",
          text: "The shells below you act as a point in the centre. Their mass goes with $r^3$.",
          cue: "sphere:1",
        },
        {
          say: "Each shell above you gives its constant value. Add them up from r to a.",
          text: "Each shell above you gives its constant value. Add them up from $r$ to $a$.",
          cue: "sphere:4",
        },
        {
          say: "The sum is a parabola. The centre is one and a half times as deep as the surface.",
          cue: "sphere:5",
        },
      ],
      stop: {
        question:
          "A student writes $V = -\\dfrac{GMr^2}{a^3}$ for a point inside the full sphere. What is missing?",
        choices: [
          "The shells above the point",
          "The factor $\\frac12$",
          "The mass below the point",
          "Nothing",
        ],
        answer: 0,
        because:
          "The shells above do not pull, but they still add to the potential. Without them, $V$ in the centre would be 0, as far away.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Say what the potential is, and give it for a point.",
          cue: "write:1",
        },
        {
          say: "Some maths books leave out G and the minus, so there V is M over r. Say which way you write it.",
          text: "Some maths books leave out $G$ and the minus, so there $V = M/r$. Say which way you write it.",
          cue: "write:1",
        },
        {
          say: "Draw the shell with one ring, and mark R, r and a. The sketch earns marks.",
          text: "Draw the shell with one ring, and mark $R$, $r$ and $a$. The sketch earns marks.",
          cue: "write:2",
        },
        {
          say: "Write the mass of the ring, and use the cosine rule to get rid of the angle.",
          cue: "write:4",
        },
        {
          say: "Then put in the limits for your point. For a full sphere, add up the shells below and above.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const v = rand.of([12, 30, 60]);
    const far = rand.of([2, 3, 4]);
    const share = rand.of([0.2, 0.5, 0.8]);
    const [a, r, side] = rand.of([
      [3, 4, 5],
      [6, 8, 10],
      [5, 12, 13],
    ]);
    const inside = (v * (3 - share * share)) / 2;
    return [
      number(
        `A shell has $V = -${v}$ MJ/kg on its surface. What is $V$ at $r = ${far}a$?`,
        -v / far,
        "MJ/kg",
        `Outside, $V = -\\dfrac{GM}{r}$. ${far} times as far means one part in ${far}: $${tidy(-v / far)}$ MJ/kg.`,
      ),
      number(
        `The same shell has $V = -${v}$ MJ/kg on its surface. What is $V$ inside, at $r = ${share}a$?`,
        -v,
        "MJ/kg",
        `Inside a shell, $V = -\\dfrac{GM}{a}$ everywhere. So it is $-${v}$ MJ/kg, as on the surface.`,
      ),
      number(
        `A full sphere has $V = -${v}$ MJ/kg on its surface. What is $V$ inside, at $r = ${share}a$?`,
        -inside,
        "MJ/kg",
        `$V = -\\dfrac{GM}{a}\\cdot\\dfrac{3 - (r/a)^2}{2} = -${v}\\cdot\\dfrac{3 - ${tidy(share * share)}}{2} = ${tidy(-inside, 1)}$ MJ/kg.`,
      ),
      sort(
        rand,
        "Is there a pull at this place?",
        {
          Pull: [
            "Just outside a shell",
            "In a full sphere, at $r = \\frac a2$",
            "Far from a full sphere",
          ],
          "No pull": [
            "In a shell, close to its wall",
            "In the centre of a full sphere",
          ],
        },
        "The pull is the slope of $V$. It is zero where $V$ is flat: everywhere inside a shell, and at the bottom of the parabola.",
      ),
      number(
        `A thin ring has the radius $a = ${a}$ and the mass $M$. How far away is each piece of it from the point on its axis at $r = ${r}$?`,
        side,
        "",
        `$\\sqrt{${a}^2 + ${r}^2} = ${side}$ for every piece. So the potential there is $-\\dfrac{GM}{${side}}$, without any integral.`,
      ),
      order(
        rand,
        "Find the potential of a shell. What comes first?",
        [
          "Cut the shell into rings around $OP$",
          "Write the mass of one ring",
          "Write $R^2$ with the cosine rule",
          "Differentiate it, and replace $\\sin\\varphi\\,d\\varphi$",
          "Integrate over $R$ with the right limits",
        ],
        "The rings are chosen so that each has one distance $R$. That is what makes the integral easy.",
      ),
      choice(
        rand,
        "The mass of the ring at the angle $\\varphi$ is a part of $M$. Which part?",
        [
          "$\\frac12\\sin\\varphi\\,d\\varphi$",
          "$\\dfrac{d\\varphi}{2\\pi}$",
          "$\\frac12\\cos\\varphi\\,d\\varphi$",
          "$\\dfrac{d\\varphi}{\\pi}$",
        ],
        "The ring has the radius $a\\sin\\varphi$ and the width $a\\,d\\varphi$. Its area is $2\\pi a^2\\sin\\varphi\\,d\\varphi$ of $4\\pi a^2$. From 0 to $\\pi$, these parts add up to 1.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "Define the gravitational potential. Show that it is the same at every point inside a thin spherical shell with the mass $M$ and the radius $a$. What does this mean for the pull inside?",
      guide: [
        [
          1,
          "$V$ is the work per unit mass to bring a small mass from infinity to the point. For a point mass, $V = -\\dfrac{GM}{r}$",
        ],
        [
          1,
          "Sketch with $O$, $P$, $a$, $r$, $R$, $\\varphi$, and a ring with $dm = \\dfrac M2\\sin\\varphi\\,d\\varphi$",
        ],
        [
          1,
          "$R^2 = r^2 + a^2 - 2ar\\cos\\varphi$, so $R\\,dR = ar\\sin\\varphi\\,d\\varphi$",
        ],
        [1, "$dV = -\\dfrac{G\\,dm}{R} = -\\dfrac{GM}{2ar}\\,dR$"],
        [
          1,
          "Inside, $R$ runs from $a - r$ to $a + r$: $V = -\\dfrac{GM}{2ar}\\cdot 2r = -\\dfrac{GM}{a}$, without $r$",
        ],
        [1, "The pull is $-\\dfrac{dV}{dr} = 0$ inside"],
      ],
    }),
    () => ({
      ask: "A thick hollow sphere has the inner radius $b$, the outer radius $2b$ and the mass $M$, spread evenly. Find the gravitational potential in its hollow.",
      guide: [
        [1, "Cut it into thin shells of the radius $s$, from $b$ to $2b$"],
        [
          2,
          "$dm = M\\,\\dfrac{4\\pi s^2\\,ds}{\\frac43\\pi(8b^3 - b^3)} = \\dfrac{3Ms^2\\,ds}{7b^3}$",
        ],
        [
          1,
          "The point lies inside each shell, so each gives $-\\dfrac{G\\,dm}{s}$",
        ],
        [
          1,
          "$V = -\\dfrac{3GM}{7b^3}\\displaystyle\\int_b^{2b} s\\,ds = -\\dfrac{3GM}{7b^3}\\cdot\\dfrac{3b^2}{2}$",
        ],
        [1, "$V = -\\dfrac{9GM}{14b}$, the same everywhere in the hollow"],
      ],
    }),
  ],
  past: {
    test: [],
    final: [
      "1782ea1c-0e22-4a90-85be-8da0ad663d07",
      "3f6f825f-a6a8-4b43-8e51-f1a7c64bdaa9",
    ],
  },
};
export default lesson;

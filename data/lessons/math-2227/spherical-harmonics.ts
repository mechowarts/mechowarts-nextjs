import { arrow, circle, dot, line, path, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { hatch, tidy } from "./parts";

const legendre = [
  () => 1,
  (x: number) => x,
  (x: number) => (3 * x * x - 1) / 2,
  (x: number) => (5 * x ** 3 - 3 * x) / 2,
];
/** Where the zonal harmonics are zero, as shares of the radius. */
const zeros = [[], [0], [0.577, -0.577], [0.775, 0, -0.775]];
/** A ball seen from the side. The zones above zero are hatched. */
const ball = (n: number) => {
  const [x, y, r] = [n * 220 - 100, 190, 88];
  const part = String(n);
  return [
    circle(x, y, r, [], { part }),
    hatch(
      (a, b) =>
        (a - x) ** 2 + (b - y) ** 2 < (r - 2) ** 2 &&
        legendre[n]((y - b) / r) > 0,
      { part, tone: "action" },
      [x - r, y - r, x + r, y + r],
      16,
    ),
    zeros[n].map((z) => {
      const half = Math.sqrt(1 - z * z) * r;
      return line(x - half, y - z * r, x + half, y - z * r, { part });
    }),
    text(x, 325, `n = ${n}`, { part }),
  ];
};

const lesson: Lesson = {
  id: "spherical-harmonics",
  course: "Math 2227",
  title: "Laplace's equation around a ball",
  topics: ["spherical harmonic", "surface zonal harmonic"],
  asked:
    "In the final of 2022 once and in the final of 2023 twice, for 5 marks each. You solve Laplace's equation in r and theta, or use the solution for a ring.",
  recap: "write",
  stages: {
    ball: {
      label:
        "A ball with an upright axis. A point P has the distance r from the centre, and the angle theta from the axis.",
      draw: [
        circle(270, 230, 110, [], { part: "ball" }),
        arrow(270, 370, 270, 55, { part: "axis" }),
        text(200, 75, "axis", { part: "axis" }),
        dot(270, 230),
        line(270, 230, 455, 110, { part: "r", tone: "action" }),
        dot(455, 110, { part: "r", tone: "action" }),
        text(490, 100, "P", { part: "r", tone: "action" }),
        text(420, 180, "r", { part: "r", tone: "action" }),
        path("M270 160A70 70 0 0 1 328 192", { part: "theta" }),
        text(292, 186, "θ", { part: "theta" }),
      ],
    },
    split: {
      steps: [
        "${(r^2u_r)_r + \\dfrac{1}{\\sin\\theta}(\\sin\\theta\\,u_\\theta)_\\theta = 0}$",
        "Try ${u = R(r)\\,\\Theta(\\theta)}$, divide by $R\\Theta$",
        "${\\dfrac1R(r^2R')' = n(n + 1)}$",
        "${\\dfrac{1}{\\Theta\\sin\\theta}(\\sin\\theta\\,\\Theta')' = -n(n + 1)}$",
      ],
    },
    radius: {
      steps: [
        "${r^2R'' + 2rR' - n(n+1)R = 0}$",
        "Try ${R = r^m}$",
        "${m(m - 1) + 2m = n(n + 1)}$",
        "${m = n}$ or ${m = -(n + 1)}$",
        "${R = A_nr^n + \\dfrac{B_n}{r^{n+1}}}$",
      ],
    },
    angle: {
      steps: [
        "Put ${x = \\cos\\theta}$, so ${\\dfrac{d}{d\\theta} = -\\sin\\theta\\,\\dfrac{d}{dx}}$",
        "${[(1 - x^2)\\Theta']' + n(n + 1)\\Theta = 0}$",
        "This is Legendre's equation",
        "Finite on the axis: ${\\Theta = P_n(\\cos\\theta)}$",
      ],
    },
    zones: {
      label:
        "Three balls seen from the side. Circles around the axis cut them into zones. With n equal to one there are two zones, with two there are three, and with three there are four. The sign changes from zone to zone.",
      draw: [
        [1, 2, 3].map(ball),
        text(340, 60, "hatched: above zero", { small: true }),
      ],
    },
    ring: {
      label:
        "A ring of radius a, seen from the side, with its axis. P lies on the axis at the height r. From P, every piece of the ring is equally far away. Q lies beside the axis.",
      draw: [
        path("M170 300a150 42 0 1 0 300 0a150 42 0 1 0 -300 0z", {
          part: "ring",
        }),
        arrow(320, 370, 320, 40, { part: "axis", tone: "soft" }),
        dot(320, 300),
        line(320, 300, 470, 300, { part: "ring" }),
        text(395, 280, "a", { part: "ring" }),
        dot(320, 120, { part: "p", tone: "action" }),
        text(350, 105, "P", { part: "p", tone: "action" }),
        text(298, 215, "r", { part: "p", tone: "action" }),
        line(320, 120, 470, 300, { part: "p", tone: "action" }),
        line(320, 120, 170, 300, { part: "p", tone: "action" }),
        dot(500, 150, { part: "q" }),
        text(530, 140, "Q", { part: "q" }),
      ],
    },
    compare: {
      steps: [
        "On the axis: ${V = -\\dfrac{GM}{\\sqrt{a^2 + r^2}}}$",
        "$r < a$: ${-\\dfrac{GM}{a}\\left[1 - \\dfrac{r^2}{2a^2} + \\dfrac{3r^4}{8a^4} - \\ldots\\right]}$",
        "There ${P_n(1) = 1}$, so ${V = \\sum A_nr^n}$",
        "Compare the powers: this gives $A_n$",
        "Everywhere: $r^n$ becomes ${r^nP_n(\\cos\\theta)}$",
      ],
    },
    write: {
      steps: [
        "The equation in $r$ and $\\theta$, without $\\varphi$",
        "${u = R\\Theta}$, both sides ${= n(n + 1)}$",
        "${R = r^m}$: ${m = n}$ or ${-(n + 1)}$",
        "${x = \\cos\\theta}$: Legendre, ${\\Theta = P_n(\\cos\\theta)}$",
        "${u = \\sum\\left(A_nr^n + \\dfrac{B_n}{r^{n+1}}\\right)P_n(\\cos\\theta)}$",
        "Inside ${B_n = 0}$, outside ${A_n = 0}$",
      ],
    },
  },
  scenes: [
    {
      id: "ball",
      title: "A distance and an angle",
      lines: [
        {
          say: "Heat around a ball, or the gravity of a planet, follows Laplace's equation. Here x and y do not fit well.",
          text: "Heat around a ball, or the gravity of a planet, follows Laplace's equation. Here $x$ and $y$ do not fit well.",
          cue: "ball:ball",
          formula: "\\nabla^2u = 0",
        },
        {
          say: "Use the distance r from the centre, and the angle theta from the axis.",
          text: "Use the distance $r$ from the centre, and the angle $\\theta$ from the axis.",
          cue: "ball:ball,axis,r,theta",
        },
        {
          say: "If the picture looks the same all around the axis, you need no third angle. This is the case in your questions.",
          cue: "ball:axis",
          formula: "u = u(r, \\theta)",
        },
      ],
    },
    {
      id: "split",
      title: "Split r from theta",
      lines: [
        {
          say: "Try a product of R and capital theta, and divide. One side has only r, and the other has only the angle.",
          text: "Try a product of $R(r)$ and $\\Theta(\\theta)$, and divide. One side has only $r$, and the other has only the angle.",
          cue: "split:2",
        },
        {
          say: "So both are constant. We call the constant n times n plus one. You will see at once why.",
          text: "So both are constant. We call the constant $n(n + 1)$. You will see at once why.",
          cue: "split:4",
        },
        {
          say: "For r, try a power, r to the m. Now the constant pays off: m is a simple number.",
          text: "For $r$, try a power, $r^m$. Now the constant pays off: $m$ is a simple number.",
          cue: "radius:4",
        },
        {
          say: "So there are two solutions. One is good near the centre, and the other one is good far away.",
          cue: "radius:5",
        },
      ],
      stop: {
        question:
          "You look for the potential outside a planet. It has to vanish far away. Which part of $R$ do you keep?",
        choices: [
          "$r^n$",
          "$\\dfrac{1}{r^{n+1}}$",
          "Both parts",
          "Only $n = 0$",
        ],
        answer: 1,
        because:
          "$r^n$ grows far away. Inside a ball it is the other way round: there $1/r^{n+1}$ would be endless at the centre.",
      },
    },
    {
      id: "angle",
      title: "The angle gives Legendre",
      lines: [
        {
          say: "For the angle, take cosine theta as a new variable. Then the sines go away.",
          text: "For the angle, take $x = \\cos\\theta$ as a new variable. Then the sines go away.",
          cue: "angle:2",
        },
        {
          say: "This is Legendre's equation. Its solution that stays finite on the axis is the polynomial P n.",
          text: "This is Legendre's equation. Its solution that stays finite on the axis is the polynomial $P_n$.",
          cue: "angle:4",
        },
        {
          say: "On a ball, P n is zero on n circles. They cut the surface into zones, like the climate zones of the earth.",
          text: "On a ball, $P_n(\\cos\\theta)$ is zero on $n$ circles. They cut the surface into zones, like the climate zones of the earth.",
          cue: "zones:1,2,3",
        },
        {
          say: "So it is called a surface zonal harmonic. Harmonic means that it comes from Laplace's equation.",
          text: "So it is called a **surface zonal harmonic**. Harmonic means that it comes from Laplace's equation.",
          cue: "zones:2",
          formula: "P_2(\\cos\\theta) = \\dfrac{3\\cos^2\\theta - 1}{2}",
        },
        {
          say: "Add up all n, and you have the general solution.",
          text: "Add up all $n$, and you have the general solution.",
          cue: "zones:1,2,3",
          formula:
            "\\sum\\left(A_nr^n + \\dfrac{B_n}{r^{n+1}}\\right)P_n(\\cos\\theta)",
        },
      ],
    },
    {
      id: "ring",
      title: "A ring with a mass",
      lines: [
        {
          say: "Now use it. A thin ring has the mass M. On its axis the potential is easy, because all of the ring is equally far away.",
          text: "Now use it. A thin ring has the mass $M$. On its axis the potential is easy, because all of the ring is equally far away.",
          cue: "ring:ring,axis,p",
          formula: "V = -\\dfrac{GM}{\\sqrt{a^2 + r^2}}",
        },
        {
          say: "But what about Q, beside the axis? The integral there is very hard. The harmonics help you out.",
          text: "But what about $Q$, beside the axis? The integral there is very hard. The harmonics help you out.",
          cue: "ring:ring,q",
        },
        {
          say: "Write the easy result as powers of r. On the axis every P n is one, so these are the numbers A n.",
          text: "Write the easy result as powers of $r$. On the axis every $P_n$ is 1, so these are the numbers $A_n$.",
          cue: "compare:4",
          formula: "\\theta = 0: \\quad P_n(1) = 1",
        },
        {
          say: "Now put P n of cosine theta next to each power. That is the potential everywhere.",
          text: "Now put $P_n(\\cos\\theta)$ next to each power. That is the potential everywhere.",
          cue: "compare:5",
          formula:
            "-\\dfrac{GM}{a}\\left[1 - \\dfrac{r^2}{2a^2}P_2(\\cos\\theta) + \\ldots\\right]",
        },
      ],
      stop: {
        question: "For $r > a$, which powers do you need for the ring?",
        choices: [
          "$\\dfrac{a}{r}$, so that it vanishes far away",
          "$\\dfrac{r}{a}$, as before",
          "Both kinds together",
          "None, the potential is zero there",
        ],
        answer: 0,
        because:
          "Take $r$ out of the root: $V = -\\dfrac{GM}{r}\\left[1 - \\dfrac{a^2}{2r^2}P_2 + \\ldots\\right]$. The first term is the potential of a point.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Write the equation without the third angle, and separate it.",
          cue: "write:2",
        },
        {
          say: "Solve for R with a power, and for the angle with Legendre.",
          text: "Solve for $R$ with a power, and for the angle with Legendre.",
          cue: "write:4",
        },
        {
          say: "Then give the whole sum, and say which part stays inside, and which stays outside.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const n = rand.of([2, 3, 4, 5]);
    const m = rand.of([1, 2, 3]);
    const angle = rand.of([60, 90, 180]);
    const cosine = { 60: 0.5, 90: 0, 180: -1 }[angle] ?? 0;
    const value = (3 * cosine * cosine - 1) / 2;
    return [
      sort(
        rand,
        "Where can this part of $R$ be used?",
        {
          "Inside a ball": ["$r^2$", "$r$", "$r^5$"],
          "Outside a ball": [
            "$\\dfrac{1}{r^2}$",
            "$\\dfrac1r$",
            "$\\dfrac{1}{r^4}$",
          ],
        },
        "Inside, the centre $r = 0$ must stay finite. Outside, $u$ must vanish far away.",
      ),
      number(
        `$R = r^m$ solves $r^2R'' + 2rR' - ${n * (n + 1)}R = 0$. Which positive $m$ fits?`,
        n,
        "",
        `$m(m + 1) = ${n * (n + 1)} = ${n} \\cdot ${n + 1}$, so $m = ${n}$. The other one is $m = -${n + 1}$.`,
      ),
      number(
        `Into how many zones do the zero circles of $P_${n}(\\cos\\theta)$ cut a ball?`,
        n + 1,
        "",
        `$P_${n}$ has ${n} zeros between $-1$ and 1, so there are ${n} circles and ${n + 1} zones.`,
      ),
      number(
        `What is $P_2(\\cos\\theta)$ at $\\theta = ${angle}°$?`,
        value,
        "",
        `$\\cos ${angle}° = ${cosine}$, so $P_2 = \\dfrac{3 \\cdot ${tidy(cosine * cosine)} - 1}{2} = ${tidy(value, 3)}$.`,
      ),
      number(
        `Outside a ball, one part of the potential is $\\dfrac{B}{r^{${m + 1}}}P_${m}(\\cos\\theta)$. You go twice as far away. By which factor does this part shrink?`,
        2 ** (m + 1),
        "",
        `$2^{${m + 1}} = ${2 ** (m + 1)}$. High $n$ vanish fast. So from far away, every body looks like a point.`,
      ),
      choice(
        rand,
        "You know $V$ only on the axis, as $V = \\sum A_nr^n$. How do you get $V$ at every point?",
        [
          "Put $P_n(\\cos\\theta)$ next to each $r^n$",
          "Put $r\\cos\\theta$ in place of $r$",
          "Multiply everything by $\\cos\\theta$",
          "Integrate over $\\theta$",
        ],
        "The general solution is $\\sum A_nr^nP_n(\\cos\\theta)$, and on the axis every $P_n(1)$ is 1. So the $A_n$ are the same.",
      ),
      order(
        rand,
        "Solve Laplace's equation in $r$ and $\\theta$. What comes first?",
        [
          "Put in $u = R(r)\\Theta(\\theta)$ and divide",
          "Set both sides equal to $n(n + 1)$",
          "Solve for $R$ with $r^m$",
          "Put $x = \\cos\\theta$ and find Legendre's equation",
          "Add up all $n$",
        ],
        "The constant $n(n + 1)$ makes both parts easy: whole powers for $R$, and polynomials for $\\Theta$.",
      ),
    ];
  },
  written: [
    (rand) => {
      const c = rand.of([3, 6, 9]);
      const a = rand.of([2, 3]);
      const square = a * a;
      const part = c / 3;
      const top = square % part || part === 1 ? part : 1;
      const share = `\\dfrac{${top === 1 ? "" : top}r^2}{${(square * top) / part}}`;
      return {
        ask: `The surface of a ball with the radius ${a} is kept at $u = ${c}\\cos^2\\theta$. Find the steady temperature $u(r, \\theta)$ inside.`,
        guide: [
          [
            1,
            "General solution: $u = \\sum\\left(A_nr^n + \\dfrac{B_n}{r^{n+1}}\\right)P_n(\\cos\\theta)$",
          ],
          [1, "Finite at $r = 0$, so $B_n = 0$"],
          [
            1,
            `$\\cos^2\\theta = \\dfrac{2P_2 + P_0}{3}$, so the surface has $${2 * (c / 3)}P_2 + ${c / 3 === 1 ? "" : c / 3}P_0$`,
          ],
          [
            1,
            `Compare at $r = ${a}$: $A_0 = ${c / 3}$ and $${square}A_2 = ${2 * (c / 3)}$`,
          ],
          [
            1,
            `$u = ${c / 3} + ${2 * (c / 3)}\\left(\\dfrac r${a}\\right)^2P_2(\\cos\\theta) = ${c / 3} + ${share}(3\\cos^2\\theta - 1)$`,
          ],
        ],
      };
    },
    () => ({
      ask: "A thin ring has the radius $a$ and the mass $M$. On its axis, $V = -\\dfrac{GM}{\\sqrt{a^2 + r^2}}$. Find $V(r, \\theta)$ far away from the ring, for $r > a$, up to the third term.",
      guide: [
        [
          1,
          "$V$ solves Laplace's equation and vanishes far away: $V = \\sum\\dfrac{B_n}{r^{n+1}}P_n(\\cos\\theta)$",
        ],
        [
          2,
          "On the axis for $r > a$: $-\\dfrac{GM}{r}\\left(1 + \\dfrac{a^2}{r^2}\\right)^{-1/2} = -\\dfrac{GM}{r}\\left[1 - \\dfrac{a^2}{2r^2} + \\dfrac{3a^4}{8r^4} - \\ldots\\right]$",
        ],
        [1, "$P_n(1) = 1$, so compare the powers of $r$ to get $B_n$"],
        [
          1,
          "$V = -\\dfrac{GM}{r}\\left[1 - \\dfrac{a^2}{2r^2}P_2(\\cos\\theta) + \\dfrac{3a^4}{8r^4}P_4(\\cos\\theta) - \\ldots\\right]$",
        ],
      ],
    }),
  ],
  past: {
    test: [],
    final: [
      "1a7ba05b-7547-4dff-829a-6694bd25910f",
      "9421c683-a15d-4e37-b352-c58014f450dc",
      "3f6f825f-a6a8-4b43-8e51-f1a7c64bdaa9",
    ],
  },
};
export default lesson;

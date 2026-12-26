import {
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
import { hatch, legendre, tidy } from "./parts";

const flat: Graph = {
  at: [70, 40, 500, 330],
  x: [-1.12, 1.12],
  y: [-1.15, 1.15],
};
const onFlat = placeIn(flat);

const mixed = (x: number) => x * legendre(2, x);
const square = (x: number) => legendre(2, x) ** 2;
const left: Graph = { at: [20, 90, 290, 230], x: [-1, 1], y: [-1.1, 1.1] };
const right: Graph = { at: [370, 90, 290, 230], x: [-1, 1], y: [-1.1, 1.1] };
/** Hatches what lies between a curve and the axis. */
const under = (sheet: Graph, f: (x: number) => number, part: string) => {
  const [x0, zero] = placeIn(sheet)(0, 0);
  const [x1, one] = placeIn(sheet)(1, 1);
  return hatch(
    (a, b) => {
      const share = (zero - b) / (zero - one);
      const value = f((a - x0) / (x1 - x0));
      return value > 0
        ? share > 0 && share < value
        : share < 0 && share > value;
    },
    { part, tone: "soft" },
    [2 * x0 - x1, one, x1, 2 * zero - one],
    16,
  );
};

const lesson: Lesson = {
  id: "legendre-proofs",
  course: "Math 2227",
  title: "Three proofs about Legendre's polynomials",
  topics: ["Legendre’s polynomials and their properties"],
  asked:
    "In the class test of 2025 each of the three proofs was asked, for 10 marks each. The proof of Rodrigues' formula was also in the final of 2019, for 6.",
  recap: "write",
  stages: {
    derive: {
      label:
        "The curve v, which is x squared minus one, squared. It is flat at both ends. Its first derivative has one zero in between, and its second derivative has two. That one is P two, only larger.",
      draw: [
        graph({
          ...flat,
          xMarks: [
            [-1, "−1"],
            [1, "1"],
          ],
          curves: [
            { f: (x) => (x * x - 1) ** 2, from: -1, to: 1, part: "v" },
            {
              f: (x) => (4 * x * (x * x - 1)) / 2,
              from: -1,
              to: 1,
              part: "one",
            },
            {
              f: (x) => legendre(2, x),
              from: -1,
              to: 1,
              part: "two",
              tone: "action",
            },
          ],
        }),
        dot(...onFlat(0, 0), { part: "one" }),
        dot(...onFlat(0.577, 0), { part: "two", tone: "action" }),
        dot(...onFlat(-0.577, 0), { part: "two", tone: "action" }),
        text(400, 62, "v", { part: "v" }),
        text(192, 66, "v′", { part: "one" }),
        text(605, 75, "v″", { part: "two", tone: "action" }),
      ],
    },
    rodrigues: {
      steps: [
        "${v = (x^2 - 1)^n}$: ${(x^2 - 1)v' = 2nxv}$",
        "Differentiate ${n + 1}$ times: ${w = v^{(n)}}$",
        "${[(1 - x^2)w']' + n(n + 1)w = 0}$",
        "Legendre's equation, so ${P_n = Cw}$",
        "${x = 1}$: ${w = 2^nn!}$, so ${C = \\dfrac{1}{2^nn!}}$",
      ],
    },
    potential: {
      label:
        "A triangle. The point O is the centre. P lies at the distance one, and Q at the distance h. The angle between them is theta, and the side from Q to P is R.",
      draw: [
        dot(130, 320),
        text(100, 340, "O"),
        line(130, 320, 474, 79, { part: "far" }),
        dot(474, 79, { part: "far" }),
        text(505, 65, "P", { part: "far" }),
        text(285, 170, "1", { part: "far" }),
        line(130, 320, 300, 320, { part: "near" }),
        dot(300, 320, { part: "near" }),
        text(330, 345, "Q", { part: "near" }),
        text(215, 350, "h", { part: "near" }),
        line(300, 320, 474, 79, { part: "side", tone: "action" }),
        text(415, 220, "R", { part: "side", tone: "action" }),
        path("M210 320A80 80 0 0 0 196 274", { part: "near" }),
        text(182, 302, "θ", { part: "near", small: true }),
      ],
    },
    generate: {
      steps: [
        "Write it as ${[1 - h(2x - h)]^{-1/2}}$",
        "Binomial series: ${1 + \\tfrac12h(2x - h)}$",
        "${+\\,\\tfrac38h^2(2x - h)^2 + \\ldots}$",
        "$h$: ${\\tfrac12 \\cdot 2x = x = P_1}$",
        "$h^2$: ${-\\tfrac12 + \\tfrac38 \\cdot 4x^2 = P_2}$",
        "$h^n$: just the series of $P_n$",
      ],
    },
    use: {
      steps: [
        "${x = 1}$: ${\\dfrac{1}{1 - h} = 1 + h + h^2 + \\ldots}$",
        "So ${P_n(1) = 1}$",
        "Put $-x$ and $-h$: nothing changes",
        "So ${P_n(-x) = (-1)^nP_n(x)}$",
      ],
    },
    areas: {
      label:
        "On the left, the product of P one and P two. The area below the axis is as large as the area above. On the right, P two squared. It is never below the axis.",
      draw: [
        under(left, mixed, "mixed"),
        graph({
          ...left,
          curves: [{ f: mixed, part: "mixed", tone: "action" }],
        }),
        text(165, 372, "P_1 P_2: zero", { part: "mixed", tone: "action" }),
        under(right, square, "square"),
        graph({
          ...right,
          curves: [{ f: square, part: "square", tone: "action" }],
        }),
        text(515, 372, "P_2 P_2: not zero", {
          part: "square",
          tone: "action",
        }),
      ],
    },
    zero: {
      steps: [
        "${[(1 - x^2)P_n']' = -n(n + 1)P_n}$",
        "Times $P_m$, swap $n$ and $m$, subtract",
        "Left: ${[(1 - x^2)(P_mP_n' - P_nP_m')]'}$",
        "From −1 to 1: 0, because ${1 - x^2 = 0}$",
        "${n \\ne m}$: so ${\\textstyle\\int P_mP_n\\,dx = 0}$",
      ],
    },
    size: {
      steps: [
        "${\\dfrac{1}{1 - 2xh + h^2} = \\left(\\sum h^nP_n\\right)^2}$",
        "Integrate: ${\\sum h^{2n}\\textstyle\\int P_n^2\\,dx}$",
        "Left: ${\\dfrac1h\\ln\\dfrac{1 + h}{1 - h} = \\sum\\dfrac{2h^{2n}}{2n + 1}}$",
        "Compare: ${\\textstyle\\int P_n^2\\,dx = \\dfrac{2}{2n + 1}}$",
      ],
    },
    write: {
      steps: [
        "Rodrigues: ${v = (x^2 - 1)^n}$, Leibniz",
        "${P_n(1) = 1}$ gives ${\\dfrac{1}{2^nn!}}$",
        "Generating: binomial, collect $h^n$",
        "${n \\ne m}$: subtract the two equations",
        "${n = m}$: square, integrate, compare",
      ],
    },
  },
  scenes: [
    {
      id: "rodrigues",
      title: "Rodrigues: differentiate again and again",
      lines: [
        {
          say: "Take x squared minus one, and square it. At both ends it is zero, and flat.",
          text: "Take $x^2 - 1$, and square it. At both ends it is zero, and flat.",
          cue: "derive:v",
          formula: "v = (x^2 - 1)^2",
        },
        {
          say: "Differentiate it, and there is a zero in between. Do it again, and there are two. This is P two, only larger.",
          text: "Differentiate it, and there is a zero in between. Do it again, and there are two. This is $P_2$, only larger.",
          cue: "derive:one,two",
          formula: "v'' = 4(3x^2 - 1) = 8P_2",
        },
        {
          say: "Rodrigues' formula says that this works for every n.",
          text: "Rodrigues' formula says that this works for every $n$.",
          cue: "derive:v,one,two",
          formula: "P_n = \\dfrac{1}{2^nn!}\\,\\dfrac{d^n}{dx^n}(x^2 - 1)^n",
        },
        {
          say: "For the proof, find a simple equation for v. Then differentiate it n plus one times, with Leibniz.",
          text: "For the proof, find a simple equation for $v$. Then differentiate it $n + 1$ times, with Leibniz.",
          cue: "rodrigues:2",
        },
        {
          say: "What comes out is Legendre's equation. So w is P n, up to a constant. The value at one gives you that constant.",
          text: "What comes out is Legendre's equation. So $w$ is $P_n$, up to a constant. The value at $x = 1$ gives you that constant.",
          cue: "rodrigues:5",
        },
      ],
      stop: {
        question:
          "Why is the $n$th derivative of $(x - 1)^n(x + 1)^n$ equal to $2^nn!$ at $x = 1$?",
        choices: [
          "All terms have the same value there",
          "Only the term with $(x - 1)^n$ differentiated $n$ times is not zero",
          "$(x + 1)^n$ is zero there",
          "It is chosen like that",
        ],
        answer: 1,
        because:
          "Every other term still has a factor $(x - 1)$, so it is 0. What stays is $n!\\,(x + 1)^n$, and that is $n!\\,2^n$ at $x = 1$.",
      },
    },
    {
      id: "generate",
      title: "One function holds them all",
      lines: [
        {
          say: "Think of a mass at Q, near the centre. Its potential at P goes with one over R.",
          text: "Think of a mass at $Q$, near the centre. Its potential at $P$ goes with $1/R$.",
          cue: "potential:far,near,side",
          formula: "R^2 = 1 - 2h\\cos\\theta + h^2",
        },
        {
          say: "Write it in powers of h, with x as cosine theta. The numbers in front are the polynomials.",
          text: "Write it in powers of $h$, with $x = \\cos\\theta$. The numbers in front are the polynomials.",
          cue: "potential:side",
          formula: "\\dfrac{1}{\\sqrt{1 - 2xh + h^2}} = \\sum h^nP_n(x)",
        },
        {
          say: "For the proof, use the binomial series, and collect equal powers of h.",
          text: "For the proof, use the binomial series, and collect equal powers of $h$.",
          cue: "generate:5",
        },
        {
          say: "In general, h to the n collects these terms, with k from zero up. That is the series of P n.",
          text: "In general, $h^n$ collects these terms, with $k$ from 0 up. That is the series of $P_n$.",
          cue: "generate:6",
          formula:
            "\\dfrac{(-1)^k(2n - 2k)!}{2^nk!\\,(n-k)!\\,(n-2k)!}\\,x^{n-2k}",
        },
        {
          say: "Now two properties come for free. Put in x equal to one. Then put in the minus signs.",
          text: "Now two properties come for free. Put in $x = 1$. Then put in the minus signs.",
          cue: "use:4",
          formula: "\\dfrac{1}{\\sqrt{1 - 2xh + h^2}} = \\sum h^nP_n(x)",
        },
      ],
    },
    {
      id: "areas",
      title: "Two of them never mix",
      lines: [
        {
          say: "Multiply two different ones, and integrate. The areas above and below cancel exactly.",
          cue: "areas:mixed",
          formula: "\\int_{-1}^{1} P_mP_n\\,dx = 0",
        },
        {
          say: "Multiply one by itself, and the area is always positive.",
          cue: "areas:square",
          formula: "\\int_{-1}^{1} P_n^2\\,dx = \\dfrac{2}{2n + 1}",
        },
        {
          say: "For the first part, take both equations. Multiply each by the other polynomial, and subtract.",
          cue: "zero:2",
          formula: "\\int_{-1}^{1} P_mP_n\\,dx = 0",
        },
        {
          say: "The left side becomes one whole derivative. It holds one minus x squared, so it is zero at both ends.",
          text: "The left side becomes one whole derivative. It holds $1 - x^2$, so it is zero at both ends.",
          cue: "zero:5",
        },
        {
          say: "For the second part, square the generating function, integrate, and compare the powers of h.",
          text: "For the second part, square the generating function, integrate, and compare the powers of $h$.",
          cue: "size:4",
          formula: "\\int_{-1}^{1} P_n^2\\,dx = \\dfrac{2}{2n + 1}",
        },
        {
          say: "So you can take any function apart, just as with a Fourier series.",
          cue: "areas:mixed,square",
          formula: "c_n = \\dfrac{2n + 1}{2}\\int_{-1}^{1} f\\,P_n\\,dx",
        },
      ],
      stop: {
        question: "How big is $\\displaystyle\\int_{-1}^{1} P_3(x)\\,dx$?",
        choices: ["$\\frac27$", "$0$", "$2$", "$\\frac12$"],
        answer: 1,
        because:
          "$P_0 = 1$, so this is $\\int P_0P_3\\,dx$, with two different ones. $\\frac27$ belongs to $\\int P_3^2\\,dx$.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "First write what you want to prove, with all its limits.",
          cue: "write:0",
        },
        {
          say: "For Rodrigues, differentiate with Leibniz, name the equation, and then find the constant.",
          cue: "write:2",
        },
        {
          say: "For the generating function, show the powers up to h squared, and then the general one.",
          text: "For the generating function, show the powers up to $h^2$, and then the general one.",
          cue: "write:3",
        },
        {
          say: "For the integral, do the two cases one after the other.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const n = rand.of([2, 3, 4, 5]);
    const m = rand.of([3, 4, 5]);
    const factorial = [1, 1, 2, 6, 24, 120][m];
    const [x, h] = rand.of([
      [0.5, 0.4],
      [0.6, 0.5],
      [0.8, 0.3],
    ]);
    const root = 1 - 2 * x * h + h * h;
    const [a, b] = rand.of([
      [3, 2],
      [2, 5],
      [4, 3],
    ]);
    return [
      number(
        `How big is $\\displaystyle\\int_{-1}^{1} P_${n}(x)^2\\,dx$?`,
        2 / (2 * n + 1),
        "",
        `$\\dfrac{2}{2n + 1} = \\dfrac{2}{${2 * n + 1}} = ${tidy(2 / (2 * n + 1), 3)}$.`,
      ),
      sort(
        rand,
        "The integral runs from $-1$ to 1. Is it zero?",
        {
          Zero: [
            "$\\int P_1P_2\\,dx$",
            "$\\int P_4\\,dx$",
            "$\\int x\\,P_3\\,dx$",
          ],
          "Not zero": [
            "$\\int P_2P_2\\,dx$",
            "$\\int P_0\\,dx$",
            "$\\int x\\,P_1\\,dx$",
          ],
        },
        "$1 = P_0$ and $x = P_1$. So look for two different indices. $\\int P_4\\,dx$ is $\\int P_0P_4\\,dx$.",
      ),
      number(
        `Rodrigues' formula divides by $2^nn!$. How big is this number for $n = ${m}$?`,
        2 ** m * factorial,
        "",
        `$2^{${m}} \\cdot ${m}! = ${2 ** m} \\cdot ${factorial} = ${2 ** m * factorial}$.`,
      ),
      number(
        `How big is the whole sum $P_0(${x}) + ${h}\\,P_1(${x}) + ${h}^2P_2(${x}) + \\ldots$?`,
        1 / Math.sqrt(root),
        "",
        `It is the generating function: $\\dfrac{1}{\\sqrt{1 - 2 \\cdot ${x} \\cdot ${h} + ${h}^2}} = \\dfrac{1}{\\sqrt{${tidy(root, 3)}}} = ${tidy(1 / Math.sqrt(root), 3)}$.`,
      ),
      number(
        `$f = ${a}P_1 + ${b}P_2$. How big is $\\displaystyle\\int_{-1}^{1} f\\,P_2\\,dx$?`,
        (2 * b) / 5,
        "",
        `The $P_1$ part gives 0. The other gives $${b} \\cdot \\dfrac25 = ${tidy((2 * b) / 5)}$.`,
      ),
      choice(
        rand,
        "In the proof for $m \\ne n$, why is the left side zero after the integral from $-1$ to 1?",
        [
          "$1 - x^2$ is zero at both ends",
          "$P_n$ is zero at both ends",
          "The function is odd",
          "$P_n'$ is zero at both ends",
        ],
        "$P_n(1)$ is 1, not 0. The factor $1 - x^2$ makes the bracket vanish, for every pair $m$ and $n$.",
      ),
      order(
        rand,
        "Prove Rodrigues' formula. What comes first?",
        [
          "Set $v = (x^2 - 1)^n$, and find $(x^2 - 1)v' = 2nxv$",
          "Differentiate it $n + 1$ times with Leibniz",
          "See Legendre's equation for $v^{(n)}$",
          "Write $P_n = C\\,v^{(n)}$",
          "Find $C$ from $P_n(1) = 1$",
        ],
        "The equation fixes $P_n$ only up to a constant. So the constant comes last.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "State Rodrigues' formula. Use it to show that $\\displaystyle\\int_{-1}^{1} x^mP_n(x)\\,dx = 0$ for every whole $m < n$.",
      guide: [
        [1, "$P_n = \\dfrac{1}{2^nn!}\\,\\dfrac{d^n}{dx^n}(x^2 - 1)^n$"],
        [
          2,
          "By parts once: $\\left[x^mv^{(n-1)}\\right]_{-1}^{1} - m\\displaystyle\\int_{-1}^{1} x^{m-1}v^{(n-1)}\\,dx$, with $v = (x^2 - 1)^n$",
        ],
        [
          1,
          "The bracket is 0: every derivative below the $n$th still has the factor $x^2 - 1$",
        ],
        [
          1,
          "After $m$ steps, only $\\pm m!\\displaystyle\\int_{-1}^{1} v^{(n-m)}\\,dx$ is left",
        ],
        [
          1,
          "This is $\\pm m!\\left[v^{(n-m-1)}\\right]_{-1}^{1} = 0$, because $n - m - 1$ is not below 0",
        ],
      ],
    }),
    () => ({
      ask: "$f(x) = 0$ for $-1 < x < 0$, and $f(x) = 1$ for $0 < x < 1$. Write $f$ as a series of Legendre polynomials, up to $P_3$.",
      guide: [
        [
          1,
          "$f = \\sum c_nP_n$ with $c_n = \\dfrac{2n + 1}{2}\\displaystyle\\int_{-1}^{1} fP_n\\,dx = \\dfrac{2n + 1}{2}\\int_0^1 P_n\\,dx$",
        ],
        [
          1,
          "$c_0 = \\dfrac12$ and $c_1 = \\dfrac32\\cdot\\dfrac12 = \\dfrac34$",
        ],
        [
          1,
          "$c_2 = \\dfrac52\\displaystyle\\int_0^1 \\dfrac{3x^2 - 1}{2}\\,dx = 0$",
        ],
        [
          1,
          "$c_3 = \\dfrac72\\displaystyle\\int_0^1 \\dfrac{5x^3 - 3x}{2}\\,dx = \\dfrac72\\cdot\\left(-\\dfrac18\\right) = -\\dfrac{7}{16}$",
        ],
        [1, "$f = \\dfrac12P_0 + \\dfrac34P_1 - \\dfrac{7}{16}P_3 + \\ldots$"],
      ],
    }),
  ],
  past: {
    test: [
      "6ec02f4b-9591-403f-ba49-51ae33e18963",
      "ffd1a3f9-f2db-4b64-b940-cb78b847de67",
      "8d2b6e34-db3f-4b5e-a831-48f204103646",
    ],
    final: ["46cf31e0-52d6-4ac3-b53d-e734f1767c8e"],
  },
};
export default lesson;

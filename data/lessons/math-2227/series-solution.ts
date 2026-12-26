import { arrow, box, graph, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { tidy } from "./parts";

const exact = (x: number) =>
  x < 1e-6 ? 1 : Math.sinh(Math.sqrt(2 * x)) / Math.sqrt(2 * x);

const lesson: Lesson = {
  id: "series-solution",
  course: "Math 2227",
  title: "Solving a differential equation with a series",
  topics: ["Solution of differential equations in series"],
  asked:
    "In the finals of 2020 and 2021 as a whole question of 12 marks, and twice in the class test of 2025, for 10 marks each. You name the kind of the point, and then find both series.",
  recap: "write",
  stages: {
    kind: {
      label:
        "A flow chart. Are P and Q finite at the point? Then it is ordinary. If not, are x times P and x squared times Q finite? Then it is regular. If not, it is irregular.",
      draw: [
        box(20, 40, 290, 74, "P, Q finite?", { part: "first" }),
        arrow(310, 77, 436, 77, { part: "ordinary" }),
        text(370, 52, "yes", { part: "ordinary", small: true }),
        box(440, 40, 220, 74, "ordinary", { part: "ordinary" }),
        arrow(165, 114, 165, 176, { part: "second" }),
        text(200, 146, "no", { part: "second", small: true }),
        box(20, 180, 290, 74, "xP, x^2Q finite?", { part: "second" }),
        arrow(310, 217, 436, 217, { part: "regular", tone: "action" }),
        text(370, 192, "yes", {
          part: "regular",
          tone: "action",
          small: true,
        }),
        box(440, 180, 220, 74, "regular", { part: "regular", tone: "action" }),
        arrow(165, 254, 165, 316, { part: "irregular" }),
        text(200, 286, "no", { part: "irregular", small: true }),
        box(20, 320, 290, 74, "irregular", { part: "irregular" }),
      ],
    },
    test: {
      steps: [
        "${P = \\dfrac{5}{x(x-3)^2}}$, ${Q = \\dfrac{1}{(x-3)^2}}$",
        "At 0, $xP$ and $x^2Q$ are finite: regular",
        "At 3, ${(x-3)P = \\dfrac{5}{x(x-3)}}$",
        "That is still endless at 3: irregular",
      ],
    },
    method: {
      steps: [
        "${y = \\sum a_k\\,x^{m+k}}$, with ${a_0 \\ne 0}$",
        "Put in $y$, $y'$ and $y''$",
        "Lowest power $x^{m-1}$: ${m(2m + 1)a_0 = 0}$",
        "So ${m = 0}$ or ${m = -\\dfrac12}$",
        "$x^{m+k}$: ${a_{k+1} = \\dfrac{a_k}{(m+k+1)(2m+2k+3)}}$",
      ],
    },
    numbers: {
      steps: [
        "${m = 0}$: ${a_{k+1} = \\dfrac{a_k}{(k+1)(2k+3)}}$",
        "${a_1 = \\dfrac13}$, ${a_2 = \\dfrac13\\cdot\\dfrac{1}{2\\cdot5} = \\dfrac{1}{30}}$",
        "${m = -\\dfrac12}$: ${a_{k+1} = \\dfrac{a_k}{(k+1)(2k+1)}}$",
        "${a_1 = 1}$, ${a_2 = \\dfrac{1}{2\\cdot3} = \\dfrac16}$",
      ],
    },
    follow: {
      label:
        "The first solution as a curve. A straight line leaves it early. With each more term, the series follows the curve further.",
      draw: [
        graph({
          at: [40, 50, 500, 310],
          x: [0, 20],
          y: [0, 46],
          xName: "x",
          curves: [
            { f: exact, part: "exact" },
            {
              f: (x) => 1 + x / 3,
              part: "two",
              tone: "action",
            },
            {
              f: (x) => 1 + x / 3 + (x * x) / 30,
              part: "three",
              tone: "action",
            },
            {
              f: (x) => 1 + x / 3 + (x * x) / 30 + x ** 3 / 630,
              part: "four",
              tone: "action",
            },
          ],
        }),
        text(565, 62, "y", { part: "exact" }),
        text(605, 305, "2 terms", { part: "two", tone: "action" }),
        text(605, 218, "3 terms", { part: "three", tone: "action" }),
        text(605, 133, "4 terms", { part: "four", tone: "action" }),
      ],
    },
    roots: {
      head: ["Roots", "Second solution"],
      rows: [
        ["Differ by a fraction", "a second series"],
        ["Equal", "${y_1\\ln x}$ + a series"],
        ["Differ by 1, 2, …", "often with $\\ln x$ too"],
      ],
    },
    equal: {
      steps: [
        "Keep $m$ free, use only the recurrence",
        "Left side: only ${a_0m^2x^{m-1}}$ is left",
        "Its $\\dfrac{\\partial}{\\partial m}$ is also 0 at ${m = 0}$",
        "So ${y_2 = \\left(\\dfrac{\\partial y}{\\partial m}\\right)_{m=0}}$",
        "${\\dfrac{\\partial}{\\partial m}x^m = x^m\\ln x}$ brings the $\\ln x$",
      ],
    },
    write: {
      steps: [
        "Divide by the factor of $y''$: $P$, $Q$",
        "Test $xP$ and $x^2Q$: a regular point",
        "Put in ${y = \\sum a_k\\,x^{m+k}}$",
        "Lowest power: the roots $m$",
        "General power: $a_{k+1}$ from $a_k$",
        "Two roots: ${y = Ay_1 + By_2}$",
      ],
    },
  },
  scenes: [
    {
      id: "idea",
      title: "Build it term by term",
      lines: [
        {
          say: "Many equations have no solution in a closed form. Then we build it from powers of x, one term after the other.",
          text: "Many equations have no solution in a closed form. Then we build it from powers of $x$, one term after the other.",
          cue: "follow:exact,two",
          formula: "y = a_0 + a_1x + a_2x^2 + \\ldots",
        },
        {
          say: "Each new term follows the true curve a little further. So we only need a rule for the numbers a k.",
          text: "Each new term follows the true curve a little further. So we only need a rule for the numbers $a_k$.",
          cue: "follow:exact,two,three,four",
        },
      ],
    },
    {
      id: "kind",
      title: "First look at the point",
      lines: [
        {
          say: "Before you start, ask what kind of point you have. Divide, so that y two dashes stands alone.",
          text: "Before you start, ask what kind of point you have. Divide, so that $y''$ stands alone.",
          cue: "kind:first,ordinary",
          formula: "y'' + P(x)\\,y' + Q(x)\\,y = 0",
        },
        {
          say: "If P and Q are finite there, or in exact words analytic, the point is ordinary. Then a simple power series works.",
          text: "If $P$ and $Q$ are finite there, or in exact words analytic, the point is **ordinary**. Then a simple power series works.",
          cue: "kind:ordinary",
        },
        {
          say: "If not, multiply P by x, and Q by x squared. If that makes both finite, the point is regular.",
          text: "If not, multiply $P$ by $x$, and $Q$ by $x^2$. If that makes both finite, the point is **regular**.",
          cue: "kind:second,regular",
        },
        {
          say: "Else it is irregular, and our method fails. Here is a test with two points.",
          text: "Else it is **irregular**, and our method fails. Here is a test with two points.",
          cue: "test:4",
          formula: "x(x-3)^2y'' + 5y' + xy = 0",
        },
      ],
      stop: {
        question: "What kind of point is $x = 0$ for $x^2y'' + 3y' + y = 0$?",
        choices: ["Ordinary", "Regular singular", "Irregular singular"],
        answer: 2,
        because:
          "$P = \\dfrac{3}{x^2}$, so $xP = \\dfrac3x$ is still endless at 0. One power of $x$ is all you may use for $P$.",
      },
    },
    {
      id: "method",
      title: "The method of Frobenius",
      lines: [
        {
          say: "At a regular point, the series may start with any power, x to the m. We have to find m first.",
          text: "At a regular point, the series may start with any power, $x^m$. We have to find $m$ first.",
          cue: "method:1",
          formula: "2xy'' + 3y' - y = 0",
        },
        {
          say: "Put it in. The sum is zero for every x, so each power alone must be zero.",
          text: "Put it in. The sum is zero for every $x$, so each power alone must be zero.",
          cue: "method:2",
        },
        {
          say: "The lowest power has only a nought in it. It gives an equation for m, with two roots.",
          text: "The lowest power has only $a_0$ in it. It gives an equation for $m$, with two roots.",
          cue: "method:4",
        },
        {
          say: "Every other power ties a new number to the one before. This is the recurrence.",
          cue: "method:5",
        },
        {
          say: "Now put in the first root. Begin with a nought equal to one. Then go on step by step.",
          text: "Now put in the first root. Begin with ${a_0 = 1}$. Then go on step by step.",
          cue: "numbers:2",
        },
        {
          say: "Then do the same with the second root. It has a rule of its own.",
          cue: "numbers:4",
        },
        {
          say: "You get two different series. Their sum, with two free constants, is the full solution.",
          cue: "numbers:4",
          formula:
            "\\begin{aligned}&\\textstyle y_1 = 1 + \\frac{x}{3} + \\frac{x^2}{30} + \\ldots\\\\&\\textstyle y_2 = x^{-1/2}(1 + x + \\frac{x^2}{6} + \\ldots)\\end{aligned}",
        },
      ],
      stop: {
        question:
          "For $m = 0$ the rule is $a_{k+1} = \\dfrac{a_k}{(k+1)(2k+3)}$, and $a_2 = \\frac{1}{30}$. What is $a_3$?",
        choices: [
          "$\\frac{1}{30}\\cdot\\frac{1}{4\\cdot9} = \\frac{1}{1080}$",
          "$\\frac{1}{30}\\cdot\\frac{1}{3\\cdot7} = \\frac{1}{630}$",
          "$\\frac{1}{3\\cdot7} = \\frac{1}{21}$",
          "$\\frac{1}{30}\\cdot\\frac{1}{3\\cdot5} = \\frac{1}{450}$",
        ],
        answer: 1,
        because:
          "For $a_3$ you need $k = 2$, not 3: $(2+1)(4+3) = 21$. And do not forget the $a_2$ in front.",
      },
    },
    {
      id: "roots",
      title: "When the roots are equal",
      lines: [
        {
          say: "If the two roots differ by a fraction, you are done. If they are equal, you get only one series.",
          cue: "roots:2",
        },
        {
          say: "For the second one, keep m free. Then only one term is left over, and it has m squared in it.",
          text: "For the second one, keep $m$ free. Then only one term is left over, and it has $m^2$ in it.",
          cue: "equal:2",
          formula: "xy'' + y' + y = 0",
        },
        {
          say: "So even its derivative by m is zero, at m equal to zero. That is why this derivative is a solution too.",
          text: "So even its derivative by $m$ is zero, at $m = 0$. That is why this derivative is a solution too.",
          cue: "equal:4",
        },
        {
          say: "Differentiating x to the m gives a logarithm. So the second solution has the first one in it, times log x.",
          text: "Differentiating $x^m$ gives a logarithm. So the second solution has the first one in it, times $\\ln x$.",
          cue: "equal:5",
          formula: "y_2 = y_1\\ln x + \\ldots",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Name the point first, and show both tests.",
          cue: "write:2",
        },
        {
          say: "Put in the series, and write the lowest power on a line of its own.",
          cue: "write:4",
        },
        {
          say: "Then write the recurrence, and three or four numbers for each root.",
          cue: "write:5",
        },
        {
          say: "End with the full solution. It needs two constants.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const [p, q, root] = rand.of([
      [3, 2, "\\frac13"],
      [7, 4, "\\frac37"],
      [5, 2, "\\frac35"],
      [4, 3, "\\frac14"],
    ] as const);
    const [s, t] = rand.of([
      [2, 1],
      [3, 1],
      [3, 2],
      [4, 1],
    ]);
    const second = 1 / (t * 2 * (s + t));
    return [
      sort(
        rand,
        "What kind of point is $x = 0$?",
        {
          Ordinary: ["$y'' + xy' + y = 0$", "$(1 - x^2)y'' - 2xy' + 6y = 0$"],
          Regular: ["$xy'' + y' + y = 0$", "$x^2y'' + xy' + 4y = 0$"],
          Irregular: ["$x^2y'' + y' + y = 0$", "$x^3y'' + xy' + y = 0$"],
        },
        "Divide by the factor of $y''$ first. $P$ may have one $x$ below, and $Q$ may have $x^2$ below. More than that is irregular.",
      ),
      number(
        `The lowest power of $${p}xy'' + ${q}y' + y = 0$ gives $${p}m(m-1) + ${q}m = 0$. One root is 0. How big is the other one?`,
        1 - q / p,
        "",
        `$m(${p}m - ${p - q}) = 0$, so $m = ${root} = ${tidy(1 - q / p, 3)}$. The $y$ term does not help here, because its power is higher.`,
      ),
      number(
        `$a_{k+1} = \\dfrac{a_k}{(k+1)(${s}k + ${t})}$ and $a_0 = 1$. How big is $a_2$? Give a decimal number.`,
        second,
        "",
        `$a_1 = \\dfrac{1}{1\\cdot${t}}$ with $k = 0$, and $a_2 = \\dfrac{a_1}{2\\cdot${s + t}}$ with $k = 1$. That is $\\dfrac{1}{${t * 2 * (s + t)}} = ${tidy(second, 4)}$.`,
      ),
      choice(
        rand,
        "The equation for $m$ has two equal roots, $m = 0$. How do you find the second solution?",
        [
          "Differentiate $y(x, m)$ by $m$, and set $m = 0$",
          "Take the same series times $x$",
          "Differentiate $y_1$ by $x$",
          "Take the same series with $-m$",
        ],
        "The left side has $m^2$, so its derivative by $m$ is also zero at $m = 0$. The result contains $y_1\\ln x$.",
      ),
      choice(
        rand,
        "The roots are $0$ and $\\frac13$. What is the full solution?",
        [
          "$A(1 + a_1x + \\ldots) + Bx^{1/3}(1 + b_1x + \\ldots)$",
          "$A(1 + a_1x + \\ldots) + B(1 + b_1x + \\ldots)$",
          "$Ax^{1/3}(1 + a_1x + \\ldots)$",
          "$A(1 + a_1x + \\ldots)(1 + \\ln x)$",
        ],
        "Each root gives its own series with its own numbers, and each starts with $x^m$. A logarithm is needed only if the roots are equal, or differ by a whole number.",
      ),
      order(
        rand,
        "Solve an equation near a regular point. What comes first?",
        [
          "Test $xP$ and $x^2Q$",
          "Put in $y = \\sum a_kx^{m+k}$",
          "Find $m$ from the lowest power",
          "Find $a_{k+1}$ from $a_k$",
          "Write the numbers for each root",
          "Write $y = Ay_1 + By_2$",
        ],
        "The test tells you that the method works at all. The recurrence still has $m$ in it, so one rule serves both roots.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "Determine the kind of the point $x = 0$ for $3xy'' + y' - y = 0$. Then find the general solution near $x = 0$ as a series.",
      guide: [
        [
          2,
          "$P = \\dfrac{1}{3x}$ and $Q = -\\dfrac{1}{3x}$ are not finite. $xP = \\dfrac13$ and $x^2Q = -\\dfrac x3$ are, so it is a regular singular point",
        ],
        [
          2,
          "With $y = \\sum a_kx^{m+k}$: $\\sum a_k(m+k)(3m+3k-2)x^{m+k-1} - \\sum a_kx^{m+k} = 0$",
        ],
        [1, "Lowest power: $m(3m - 2) = 0$, so $m = 0$ or $m = \\dfrac23$"],
        [1, "$a_{k+1} = \\dfrac{a_k}{(m+k+1)(3m+3k+1)}$"],
        [
          2,
          "$m = 0$: $y_1 = 1 + x + \\dfrac{x^2}{8} + \\dfrac{x^3}{168} + \\ldots$",
        ],
        [
          2,
          "$m = \\dfrac23$: $y_2 = x^{2/3}\\left(1 + \\dfrac x5 + \\dfrac{x^2}{80} + \\ldots\\right)$",
        ],
        [1, "The roots differ by a fraction, so $y = Ay_1 + By_2$"],
      ],
    }),
    () => ({
      ask: "Define an ordinary point, a regular singular point and an irregular singular point. Find and name the singular points of $(x^2 - 4)^2y'' + (x + 2)y' + y = 0$.",
      guide: [
        [
          2,
          "For $y'' + Py' + Qy = 0$: ordinary, if $P$ and $Q$ are analytic at $x_0$. Regular singular, if not, but $(x - x_0)P$ and $(x - x_0)^2Q$ are. Irregular, if these are not",
        ],
        [
          1,
          "$P = \\dfrac{1}{(x-2)^2(x+2)}$ and $Q = \\dfrac{1}{(x-2)^2(x+2)^2}$, so the singular points are 2 and $-2$",
        ],
        [
          1,
          "$x = -2$: $(x+2)P = \\dfrac{1}{(x-2)^2}$ and $(x+2)^2Q = \\dfrac{1}{(x-2)^2}$ are finite, so it is regular",
        ],
        [
          1,
          "$x = 2$: $(x-2)P = \\dfrac{1}{(x-2)(x+2)}$ is not finite, so it is irregular",
        ],
        [1, "All other points are ordinary"],
      ],
    }),
  ],
  past: {
    test: [
      "78feab7d-45d3-42a1-a7ca-3b42eec8bf21",
      "bd898f9d-6ac3-48a2-884b-d2f963f65c47",
    ],
    final: ["e59e5f97-982f-4d6c-8996-167ba50fa91b"],
  },
};
export default lesson;

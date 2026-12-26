import { dot, graph, placeIn, text, type Graph } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { legendre, tidy } from "./parts";

const sheet: Graph = { at: [90, 50, 480, 330], x: [-1, 1], y: [-1.1, 1.1] };
const on = placeIn(sheet);

/** A number in front of a letter: no 1, and its own sign. */
const front = (value: number, first = false) =>
  `${value < 0 ? "-" : first ? "" : "+"}${Math.abs(value) === 1 ? "" : tidy(Math.abs(value))}`;

const lesson: Lesson = {
  id: "legendre-polynomials",
  course: "Math 2227",
  title: "Legendre's polynomials",
  topics: ["Legendre’s polynomials and their properties"],
  asked:
    "In the finals of 2020 and 2023 you write a polynomial with them, for 6 and 5 marks. In 2022 you solve the equation, for 10. In the class test of 2025 you define them.",
  recap: "write",
  stages: {
    curves: {
      label:
        "The first four polynomials between minus one and one. P nought is a flat line, P one is a slope, P two is a bowl, and P three is an S. All of them meet at the point one, one.",
      draw: [
        graph({
          ...sheet,
          xMarks: [
            [-1, "−1"],
            [1, "1"],
          ],
          curves: [
            { f: () => 1, part: "0" },
            { f: (x) => x, part: "1" },
            { f: (x) => legendre(2, x), part: "2", tone: "action" },
            { f: (x) => legendre(3, x), part: "3", dashed: true },
          ],
        }),
        dot(...on(1, 1), { part: "meet", tone: "action" }),
        text(615, 65, "(1, 1)", { part: "meet", tone: "action" }),
        text(205, 42, "P_0", { part: "0" }),
        text(180, 358, "P_1", { part: "1" }),
        text(368, 320, "P_2", { part: "2", tone: "action" }),
        text(222, 122, "P_3", { part: "3" }),
      ],
    },
    stop: {
      steps: [
        "${a_{k+2} = \\dfrac{k(k+1) - n(n+1)}{(k+1)(k+2)}\\,a_k}$",
        "$n = 2$: ${a_2 = \\dfrac{0 - 6}{1 \\cdot 2}\\,a_0 = -3a_0}$",
        "${a_4 = \\dfrac{6 - 6}{3 \\cdot 4}\\,a_2 = 0}$, and all later ones",
        "So ${y = a_0(1 - 3x^2)}$. Make it 1 at 1:",
        "${P_2 = \\dfrac{3x^2 - 1}{2}}$",
      ],
    },
    list: {
      head: ["", "Polynomial", "Turned round"],
      rows: [
        ["$P_0$", "$1$", "${1 = P_0}$"],
        ["$P_1$", "$x$", "${x = P_1}$"],
        ["$P_2$", "$\\dfrac{3x^2 - 1}{2}$", "${x^2 = \\dfrac{2P_2 + P_0}{3}}$"],
        [
          "$P_3$",
          "$\\dfrac{5x^3 - 3x}{2}$",
          "${x^3 = \\dfrac{2P_3 + 3P_1}{5}}$",
        ],
      ],
    },
    example: {
      steps: [
        "${5x^3 = 2P_3 + 3P_1}$",
        "${3x^2 = 2P_2 + P_0}$",
        "${x = P_1}$",
        "Add up: ${2P_3 + 2P_2 + 4P_1 + P_0}$",
        "Check at ${x = 1}$: ${5 + 3 + 1 = 9}$, ${2 + 2 + 4 + 1 = 9}$",
      ],
    },
    write: {
      steps: [
        "${[(1 - x^2)y']' + n(n + 1)y = 0}$",
        "Series: at ${k = n}$ the top is 0, so it stops",
        "Set ${P_n(1) = 1}$",
        "${P_0 = 1}$, ${P_1 = x}$, then $P_2$ and $P_3$",
        "Replace $x^3$ first, then $x^2$, $x$ and 1",
        "Check: the numbers add up to $f(1)$",
      ],
    },
  },
  scenes: [
    {
      id: "family",
      title: "A family that meets at one",
      lines: [
        {
          say: "Look at this family. The first is flat, the next is a slope, then a bowl, and then an S.",
          cue: "curves:0,1,2,3",
        },
        {
          say: "They all go through one at x equal to one. That is how their size is fixed.",
          text: "They all go through 1 at $x = 1$. That is how their size is fixed.",
          cue: "curves:meet,0,1,2,3",
          formula: "P_n(1) = 1",
        },
        {
          say: "Even ones have a mirror image at the y axis. Odd ones turn over. So P two has only even powers, and P three only odd ones.",
          text: "Even ones have a mirror image at the $y$ axis. Odd ones turn over. So $P_2$ has only even powers, and $P_3$ only odd ones.",
          cue: "curves:2,3",
          formula: "P_n(-x) = (-1)^nP_n(x)",
        },
      ],
    },
    {
      id: "stop",
      title: "A series that stops",
      lines: [
        {
          say: "They come from this equation. You meet it when you solve Laplace's equation around a ball, with x as cosine theta.",
          text: "They come from this equation. You meet it when you solve Laplace's equation around a ball, with $x = \\cos\\theta$.",
          cue: "curves:0,1,2,3",
          formula:
            "\\begin{aligned}&(1 - x^2)y'' - 2xy'\\\\&\\quad + n(n+1)y = 0\\end{aligned}",
        },
        {
          say: "Solve it with a power series. Each number gives the next but one.",
          cue: "stop:1",
          formula: "y = \\sum a_kx^k",
        },
        {
          say: "Now look at the top of this fraction. When k reaches n, it is zero. So the series stops, and a polynomial is left.",
          text: "Now look at the top of this fraction. When $k$ reaches $n$, it is zero. So the series stops, and a polynomial is left.",
          cue: "stop:3",
        },
        {
          say: "For n equal to two you get this one. Choose a nought so that it is one at x equal to one.",
          text: "For $n = 2$ you get this one. Choose $a_0$ so that it is 1 at $x = 1$.",
          cue: "stop:5",
        },
        {
          say: "The odd series does not stop for n equal to two. It is endless at one, so on a ball we throw it away.",
          text: "The odd series does not stop for $n = 2$. It is endless at $x = 1$, so on a ball we throw it away.",
          cue: "stop:5",
          formula: "y = AP_n(x) + B\\,Q_n(x)",
        },
      ],
      stop: {
        question: "For $n = 5$, which series stops, and with which power?",
        choices: [
          "The even one, with $x^4$",
          "The odd one, with $x^5$",
          "Both, with $x^5$",
          "The odd one, with $x^7$",
        ],
        answer: 1,
        because:
          "The top is zero at $k = n = 5$, so $a_7 = 0$. The last power is $x^5$, and only odd powers belong to it.",
      },
    },
    {
      id: "convert",
      title: "Write a polynomial with them",
      lines: [
        {
          say: "Learn the first four by heart. They are the tools for the most common question.",
          cue: "list:4",
        },
        {
          say: "Turn each of them round, so that x squared and x cubed stand alone.",
          text: "Turn each of them round, so that $x^2$ and $x^3$ stand alone.",
          cue: "list:4",
          formula: "2P_3 = 5x^3 - 3x",
        },
        {
          say: "If there is an x to the four, you need one more of them.",
          text: "If there is an $x^4$, you need one more of them.",
          cue: "list:4",
          formula: "x^4 = \\dfrac{8P_4 + 20P_2 + 7P_0}{35}",
        },
        {
          say: "Now an example. Begin with the highest power, and replace one power after the other.",
          cue: "example:3",
          formula: "f = 5x^3 + 3x^2 + x",
        },
        {
          say: "Add up what belongs together. P one comes twice, from x cubed and from x.",
          text: "Add up what belongs together. $P_1$ comes twice, from $x^3$ and from $x$.",
          cue: "example:4",
        },
        {
          say: "Then check it in one line. At x equal to one every P is one, so the numbers must add up to f of one.",
          text: "Then check it in one line. At $x = 1$ every $P_n$ is 1, so the numbers must add up to $f(1)$.",
          cue: "example:5",
        },
      ],
      stop: {
        question: "Which part of $P_1$ is hidden in $10x^3$?",
        choices: ["0", "3", "4", "6"],
        answer: 3,
        because:
          "$5x^3 = 2P_3 + 3P_1$, so $10x^3 = 4P_3 + 6P_1$. It is easy to forget these $6P_1$. The check at $x = 1$ finds that.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Give the equation, and say that the series stops at k equal to n.",
          text: "Give the equation, and say that the series stops at $k = n$.",
          cue: "write:2",
        },
        {
          say: "Fix the size with the value one at x equal to one.",
          text: "Fix the size with the value 1 at $x = 1$.",
          cue: "write:3",
        },
        {
          say: "To write a polynomial with them, list the first ones, and replace from the highest power down.",
          cue: "write:5",
        },
        {
          say: "End with the check. It costs one line, and it saves marks.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const x = rand.of([0.2, 0.4, 0.6]);
    const a = rand.of([3, 6, 9]);
    const [c, b] = rand.of([
      [5, 2],
      [10, -1],
      [15, 4],
      [5, -4],
    ]);
    const n = rand.of([4, 6, 7]);
    return [
      number(
        `What is $P_3(${x})$?`,
        legendre(3, x),
        "",
        `$\\dfrac{5x^3 - 3x}{2} = \\dfrac{${tidy(5 * x ** 3, 3)} - ${tidy(3 * x, 3)}}{2} = ${tidy(legendre(3, x), 3)}$.`,
      ),
      number(
        `Write $${a}x^2$ with Legendre's polynomials. Which number stands in front of $P_2$?`,
        (2 * a) / 3,
        "",
        `$x^2 = \\dfrac{2P_2 + P_0}{3}$, so $${a}x^2 = ${(2 * a) / 3}P_2 + ${front(a / 3, true)}P_0$.`,
      ),
      number(
        `Write $${c}x^3 ${front(b)}x$ with Legendre's polynomials. Which number stands in front of $P_1$?`,
        (3 * c) / 5 + b,
        "",
        `$${c}x^3 = ${(2 * c) / 5}P_3 + ${(3 * c) / 5}P_1$, and $${front(b, true)}x = ${front(b, true)}P_1$. Together: ${tidy((3 * c) / 5 + b)}.`,
      ),
      sort(
        rand,
        "Which powers does it contain?",
        {
          "Only even powers": ["$P_2$", "$P_4$", "$P_0$"],
          "Only odd powers": ["$P_1$", "$P_3$", "$P_5$"],
        },
        "The recurrence goes in steps of two, from $a_k$ to $a_{k+2}$. So even and odd powers never mix.",
      ),
      choice(
        rand,
        `Legendre's equation has $n(n + 1) = ${n * (n + 1)}$. Which degree has its polynomial solution?`,
        [`${n}`, `${n + 1}`, `${n * (n + 1)}`, `${n - 1}`],
        `$${n * (n + 1)} = ${n} \\cdot ${n + 1}$, so $n = ${n}$. The series stops at $k = n$.`,
      ),
      choice(
        rand,
        "You found $x^2 + x = \\frac23P_2 + P_1 + \\frac23P_0$. What does the check at $x = 1$ say?",
        [
          "$2$ against $\\frac73$, so something is wrong",
          "$2$ against $2$, so it is right",
          "It says nothing, because $P_n(1) = 0$",
          "$1$ against $\\frac73$, so something is wrong",
        ],
        "Left: $1 + 1 = 2$. Right: $\\frac23 + 1 + \\frac23 = \\frac73$. The number at $P_0$ must be $\\frac13$.",
      ),
      order(
        rand,
        "Write $f(x)$ with Legendre's polynomials. What comes first?",
        [
          "List $P_0$ to $P_3$",
          "Solve them for $x^2$ and $x^3$",
          "Replace the powers in $f$",
          "Add up equal $P_n$",
          "Check at $x = 1$",
        ],
        "The highest power also brings smaller $P_n$ with it, so add up only at the end.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "Express $f(x) = 10x^3 - 6x^2 + x + 4$ in terms of Legendre polynomials, and check your result.",
      guide: [
        [
          1,
          "$P_0 = 1$, $P_1 = x$, $P_2 = \\dfrac{3x^2 - 1}{2}$, $P_3 = \\dfrac{5x^3 - 3x}{2}$",
        ],
        [
          1,
          "$x^2 = \\dfrac{2P_2 + P_0}{3}$ and $x^3 = \\dfrac{2P_3 + 3P_1}{5}$",
        ],
        [1, "$10x^3 = 4P_3 + 6P_1$ and $-6x^2 = -4P_2 - 2P_0$"],
        [1, "$f = 4P_3 - 4P_2 + 7P_1 + 2P_0$"],
        [1, "Check at $x = 1$: $10 - 6 + 1 + 4 = 9$ and $4 - 4 + 7 + 2 = 9$"],
      ],
    }),
    () => ({
      ask: "Solve $(1 - x^2)y'' - 2xy' + 12y = 0$ with a power series around $x = 0$. Which part is a polynomial? Name it with $P_n(x)$.",
      guide: [
        [1, "$n(n + 1) = 12$, so $n = 3$. Put in $y = \\sum a_kx^k$"],
        [
          2,
          "$a_{k+2} = \\dfrac{k(k+1) - 12}{(k+1)(k+2)}\\,a_k$, with $a_0$ and $a_1$ free",
        ],
        [
          2,
          "Odd: $a_3 = \\dfrac{2 - 12}{6}a_1 = -\\dfrac53a_1$, and $a_5 = 0$. It stops: $a_1\\left(x - \\dfrac53x^3\\right)$",
        ],
        [
          2,
          "Even: $a_2 = -6a_0$ and $a_4 = 3a_0$. It never stops: $a_0(1 - 6x^2 + 3x^4 + \\ldots)$",
        ],
        [
          1,
          "$P_3(1) = 1$ needs $a_1 = -\\dfrac32$, so $P_3 = \\dfrac{5x^3 - 3x}{2}$",
        ],
      ],
    }),
  ],
  past: {
    test: ["6ec02f4b-9591-403f-ba49-51ae33e18963"],
    final: [
      "ac4fc3bb-fd88-47e3-a123-b44b29682e58",
      "d73ca4af-71f0-49e9-90e3-997f61c63f48",
      "639564eb-b3f1-4f15-8a74-ee64cc308751",
    ],
  },
};
export default lesson;

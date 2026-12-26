import {
  dot,
  graph,
  line,
  placeIn,
  text,
  type Graph,
} from "@/lib/lessons/draw";
import { number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { bessel, tidy } from "./parts";

const skin: Graph = {
  at: [90, 70, 500, 250],
  x: [-1.08, 1.08],
  y: [-1.1, 1.1],
};
const onSkin = placeIn(skin);
const curves: Graph = { at: [60, 50, 570, 310], x: [0, 13], y: [-0.55, 1.1] };
const onCurves = placeIn(curves);

const lesson: Lesson = {
  id: "bessel-functions",
  course: "Math 2227",
  title: "Bessel's functions",
  topics: [
    "Bessel’s function",
    "Application of Bessel functions especially in mechanics",
  ],
  asked:
    "In the finals of 2019 (twice), 2020 and 2022, for 5 or 6 marks, and in the class test of 2025 for 10. It is nearly always a proof with the series.",
  recap: "write",
  stages: {
    drum: {
      label:
        "The skin of a drum, seen from the side. Its rim does not move. In its slowest swing, the whole skin goes up and down as one hill.",
      draw: [
        graph({
          ...skin,
          curves: [
            {
              f: (x) => bessel(0, 2.405 * Math.abs(x)),
              from: -1,
              to: 1,
              part: "one",
              tone: "action",
            },
            {
              f: (x) => -bessel(0, 2.405 * Math.abs(x)),
              from: -1,
              to: 1,
              part: "one",
              tone: "soft",
              dashed: true,
            },
            {
              f: (x) => bessel(0, 5.52 * Math.abs(x)),
              from: -1,
              to: 1,
              part: "two",
              only: true,
            },
          ],
        }),
        dot(...onSkin(-1, 0), { part: "rim" }),
        dot(...onSkin(1, 0), { part: "rim" }),
        text(55, 160, "rim", { part: "rim" }),
        text(625, 160, "rim", { part: "rim" }),
        text(480, 85, "2.405", { part: "one", tone: "action" }),
        text(200, 345, "5.520", { part: "two", only: true }),
      ],
    },
    curves: {
      label:
        "The functions J nought and J one. J nought starts at one, and J one starts at zero. Both swing with smaller and smaller waves.",
      draw: [
        graph({
          ...curves,
          xName: "x",
          curves: [
            { f: (x) => bessel(0, x), part: "zero", tone: "action" },
            { f: (x) => bessel(1, x), part: "one" },
          ],
        }),
        text(120, 40, "J_0", { part: "zero", tone: "action" }),
        text(200, 105, "J_1", { part: "one" }),
        [2.405, 5.52, 8.654, 11.79].map((x) =>
          dot(...onCurves(x, 0), { part: "roots", tone: "action" }),
        ),
        line(...onCurves(2.405, 0), ...onCurves(2.405, -0.42), {
          part: "roots",
          tone: "soft",
        }),
        text(onCurves(2.405, 0)[0], 355, "2.405", { part: "roots" }),
        line(...onCurves(5.52, 0), ...onCurves(5.52, -0.42), {
          part: "roots",
          tone: "soft",
        }),
        text(onCurves(5.52, 0)[0], 355, "5.520", { part: "roots" }),
      ],
    },
    half: {
      steps: [
        "${\\Gamma(\\tfrac32) = \\tfrac12\\sqrt\\pi}$, ${\\Gamma(\\tfrac52) = \\tfrac32 \\cdot \\tfrac12\\sqrt\\pi}$, …",
        "${\\sqrt{\\dfrac x2}\\,\\dfrac{2}{\\sqrt\\pi}\\left[1 - \\dfrac{x^2}{3!} + \\dfrac{x^4}{5!} - \\ldots\\right]}$",
        "The bracket is $\\sin x$ over $x$",
        "${J_{1/2} = \\sqrt{\\tfrac{2}{\\pi x}}\\,\\sin x}$",
        "The same way: ${J_{-1/2} = \\sqrt{\\tfrac{2}{\\pi x}}\\,\\cos x}$",
      ],
    },
    minus: {
      steps: [
        "Put $-n$ for $n$ in the series",
        "${r < n}$: $\\Gamma(-n + r + 1)$ is endless",
        "So these terms are 0. Start at ${r = n}$",
        "Put ${r = n + s}$, take out $(-1)^n$",
        "What is left is ${(-1)^nJ_n(x)}$",
      ],
    },
    slope: {
      steps: [
        "$x\\dfrac{d}{dx}$ brings down the power, ${n + 2r}$",
        "The $n$ gives ${n\\,J_n}$",
        "In $2r$, the $r$ cancels: ${\\dfrac{r}{r!} = \\dfrac{1}{(r-1)!}}$",
        "Put ${r = s + 1}$: this gives ${-x\\,J_{n+1}}$",
        "${x\\,J_n' = n\\,J_n - x\\,J_{n+1}}$",
      ],
    },
    tools: {
      steps: [
        "${\\dfrac{2n}{x}J_n = J_{n-1} + J_{n+1}}$",
        "${n = \\frac12}$: ${J_{3/2} = \\dfrac1xJ_{1/2} - J_{-1/2}}$",
        "${J_{3/2} = \\sqrt{\\dfrac{2}{\\pi x}}\\left(\\dfrac{\\sin x}{x} - \\cos x\\right)}$",
      ],
    },
    power: {
      steps: [
        "${e^{xt/2} = \\sum\\dfrac{1}{r!}\\left(\\dfrac x2\\right)^rt^r}$",
        "${e^{-x/2t} = \\sum\\dfrac{(-1)^s}{s!}\\left(\\dfrac x2\\right)^st^{-s}}$",
        "$t^n$ comes from ${r = n + s}$",
        "${\\sum\\dfrac{(-1)^s}{(n+s)!\\,s!}\\left(\\dfrac x2\\right)^{n+2s} = J_n}$",
        "$t^{-n}$ gives ${(-1)^nJ_n = J_{-n}}$",
      ],
    },
    write: {
      steps: [
        "Bessel's equation, and $J_n$ as a series",
        "Whole orders: say that $\\Gamma$ is endless",
        "Half orders: ${\\Gamma(p + 1) = p\\,\\Gamma(p)}$, ${\\Gamma(\\frac12) = \\sqrt\\pi}$",
        "Rename: ${r = n + s}$ or ${r = s + 1}$",
        "Higher: ${\\dfrac{2n}{x}J_n = J_{n-1} + J_{n+1}}$",
      ],
    },
  },
  scenes: [
    {
      id: "drum",
      title: "What the skin of a drum does",
      lines: [
        {
          say: "A string swings in the shape of a sine. The round skin of a drum swings in the shape of a Bessel function.",
          cue: "drum:rim,one",
          formula: "u = J_0(kr)\\cos\\omega t",
        },
        {
          say: "It looks like a wave that gets smaller, with J nought at one, and all the others at zero in the middle.",
          text: "It looks like a wave that gets smaller, with $J_0$ at 1, and all the others at 0 in the middle.",
          cue: "curves:zero,one",
          formula: "J_0(0) = 1",
        },
        {
          say: "Its zeros matter most. The rim cannot move, so the rim must lie at a zero. The first one is two point four.",
          text: "Its zeros matter most. The rim cannot move, so the rim must lie at a zero. The first one is 2.405.",
          cue: "curves:zero,roots",
          formula: "ka = 2.405, \\; 5.520, \\; \\ldots",
        },
        {
          say: "The next swing has a ring that stays still. It is two point three times as fast. That is no whole number, so a drum has no clear tone.",
          text: "The next swing has a ring that stays still. It is 2.3 times as fast. That is no whole number, so a drum has no clear tone.",
          cue: "drum:rim,two",
          formula: "\\omega = kc",
        },
      ],
    },
    {
      id: "series",
      title: "One series for every order",
      lines: [
        {
          say: "Bessel's equation belongs to round things. Solve it with a series, and you get J n.",
          text: "Bessel's equation belongs to round things. Solve it with a series, and you get $J_n$.",
          cue: "curves:zero,one",
          formula: "x^2y'' + xy' + (x^2 - n^2)y = 0",
        },
        {
          say: "Learn this series of J n by heart. Nearly every proof starts with it.",
          text: "Learn this series of $J_n(x)$ by heart. Nearly every proof starts with it.",
          cue: "curves:zero,one",
          formula:
            "\\sum_{r=0}^{\\infty} \\dfrac{(-1)^r}{r!\\,\\Gamma(n+r+1)}\\left(\\dfrac x2\\right)^{n+2r}",
        },
        {
          say: "Gamma is the factorial for all numbers. For whole orders, gamma of n plus r plus one is n plus r, factorial.",
          text: "Gamma is the factorial for all numbers. For whole orders, $\\Gamma(n + r + 1) = (n + r)!$",
          cue: "curves:zero",
          formula: "J_0 = 1 - \\dfrac{x^2}{4} + \\dfrac{x^4}{64} - \\ldots",
        },
      ],
      stop: {
        question: "What is $J_0(0)$, and what is $J_3(0)$?",
        choices: [
          "Both are 1",
          "$J_0(0) = 1$ and $J_3(0) = 0$",
          "Both are 0",
          "$J_0(0) = 0$ and $J_3(0) = 1$",
        ],
        answer: 1,
        because:
          "The first term is $\\left(\\frac x2\\right)^n$. For $n = 0$ it is 1. For every larger $n$ it is 0 at $x = 0$.",
      },
    },
    {
      id: "half",
      title: "Half orders are sines",
      lines: [
        {
          say: "For n equal to one half, write out three terms. Each gamma comes from the one before.",
          text: "For $n = \\frac12$, write out three terms. Each gamma comes from the one before.",
          cue: "half:1",
          formula: "\\Gamma(p + 1) = p\\,\\Gamma(p)",
        },
        {
          say: "Take out the first one. Then the bracket is a series that you know, sine x over x.",
          text: "Take out the first one. Then the bracket is a series that you know, $\\sin x$ over $x$.",
          cue: "half:3",
        },
        {
          say: "So this Bessel function is just a sine that gets smaller. For minus one half, you get the cosine.",
          cue: "half:5",
        },
      ],
    },
    {
      id: "proofs",
      title: "Two proofs with one trick",
      lines: [
        {
          say: "What does a negative whole order give? Put minus n into the series.",
          text: "What does a negative whole order give? Put $-n$ into the series.",
          cue: "minus:1",
          formula: "J_{-n}(x) = (-1)^nJ_n(x)",
        },
        {
          say: "Gamma is endless at zero and at the negative whole numbers. It stands below, so the first n terms are zero.",
          text: "Gamma is endless at 0 and at the negative whole numbers. It stands below, so the first $n$ terms are zero.",
          cue: "minus:3",
        },
        {
          say: "Now give the counter a new name, so that it starts at zero again. That is the trick.",
          cue: "minus:5",
        },
        {
          say: "The slope works in the same way. The derivative brings down n plus two r, and you split that.",
          text: "The slope works in the same way. The derivative brings down $n + 2r$, and you split that.",
          cue: "slope:3",
          formula: "x\\,J_n' = n\\,J_n - x\\,J_{n+1}",
        },
        {
          say: "In the second part r cancels, so give the counter a new name again.",
          text: "In the second part $r$ cancels, so give the counter a new name again.",
          cue: "slope:5",
        },
      ],
      stop: {
        question: "Why do the first $n$ terms of $J_{-n}$ vanish?",
        choices: [
          "$\\Gamma$ is 0 there, and it stands on top",
          "$\\Gamma$ is endless there, and it stands below",
          "$\\left(\\frac x2\\right)^{-n}$ is 0",
          "The signs cancel",
        ],
        answer: 1,
        because:
          "$-n + r + 1$ is 0 or negative for $r < n$, and there $\\Gamma$ is endless. One over something endless is zero. Write this sentence in your answer.",
      },
    },
    {
      id: "tools",
      title: "Climb from order to order",
      lines: [
        {
          say: "Three neighbours belong together. If you know two of them, you get the third.",
          cue: "tools:1",
        },
        {
          say: "So from one half you can climb to three halves, and further. From minus one half, go down in the same way. You need no new series.",
          text: "So from $\\frac12$ you can climb to $\\frac32$, and further. From $-\\frac12$, go down in the same way. You need no new series.",
          cue: "tools:3",
        },
        {
          say: "And one power of e holds all the whole orders. To prove it, write two series, and multiply them.",
          text: "And one power of $e$ holds all the whole orders. To prove it, write two series, and multiply them.",
          cue: "power:2",
          formula:
            "e^{\\frac x2(t - \\frac1t)} = \\sum_{-\\infty}^{\\infty} t^nJ_n(x)",
        },
        {
          say: "For t to the n, the two counters must differ by n. What you collect there is just the series of J n.",
          text: "For $t^n$, the two counters must differ by $n$. What you collect there is just the series of $J_n$.",
          cue: "power:5",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Start with Bessel's equation and the series of J n.",
          text: "Start with Bessel's equation and the series of $J_n$.",
          cue: "write:1",
        },
        {
          say: "Say what gamma does, for whole orders or for halves.",
          cue: "write:3",
        },
        {
          say: "Show clearly how you rename the counter. For higher halves, climb with the neighbours.",
          cue: "write:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const x = rand.of([0.6, 0.8, 1]);
    const three = 1 - (x * x) / 4 + x ** 4 / 64;
    const h = rand.of([1, 2, 2.5]);
    const half = Math.sqrt(2 / (Math.PI * h)) * Math.sin(h);
    const [at, zero, one] = rand.of([
      [1, 0.7652, 0.4401],
      [2, 0.2239, 0.5767],
      [3, -0.2601, 0.3391],
    ]);
    const two = (2 / at) * one - zero;
    const [radius, speed] = rand.of([
      [0.2, 100],
      [0.15, 90],
      [0.25, 120],
    ]);
    const tone = (2.405 * speed) / (2 * Math.PI * radius);
    return [
      number(
        `Take the first three terms, $J_0 = 1 - \\dfrac{x^2}{4} + \\dfrac{x^4}{64}$. How big is $J_0(${x})$?`,
        three,
        "",
        `$1 - ${tidy((x * x) / 4, 4)} + ${tidy(x ** 4 / 64, 4)} = ${tidy(three, 4)}$. The next term is far smaller.`,
      ),
      number(
        `How big is $J_{1/2}(${h})$? Use the sine formula, with $x$ in radians.`,
        half,
        "",
        `$\\sqrt{\\dfrac{2}{\\pi\\cdot${h}}}\\,\\sin ${h} = ${tidy(Math.sqrt(2 / (Math.PI * h)), 4)} \\cdot ${tidy(Math.sin(h), 4)} = ${tidy(half, 3)}$.`,
      ),
      number(
        `$J_0(${at}) = ${zero}$ and $J_1(${at}) = ${one}$. How big is $J_2(${at})$?`,
        two,
        "",
        `$n = 1$: $J_2 = \\dfrac{2}{x}J_1 - J_0 = ${tidy(2 / at, 3)} \\cdot ${one} ${zero < 0 ? "+" : "-"} ${Math.abs(zero)} = ${tidy(two, 3)}$.`,
      ),
      number(
        `A drum has the radius ${radius} m, and waves run on its skin with ${speed} m/s. What is its lowest frequency? Use $ka = 2.405$ and $2\\pi f = kc$.`,
        tone,
        "Hz",
        `$k = \\dfrac{2.405}{${radius}} = ${tidy(2.405 / radius, 2)}$ per metre, so $f = \\dfrac{kc}{2\\pi} = ${tidy(tone, 0)}$ Hz.`,
      ),
      sort(
        rand,
        "Is it the same as with the positive order?",
        {
          "The same": ["$J_{-2}(x)$", "$J_{-4}(x)$"],
          "With a minus": ["$J_{-1}(x)$", "$J_{-3}(x)$"],
          "Another function": ["$J_{-1/2}(x)$"],
        },
        "$J_{-n} = (-1)^nJ_n$ holds for whole $n$ only. For $\\frac12$ and $-\\frac12$, you get a sine and a cosine.",
      ),
      order(
        rand,
        "Prove $J_{-n} = (-1)^nJ_n$. What comes first?",
        [
          "Write the series with $-n$",
          "The first $n$ terms are zero, because $\\Gamma$ is endless",
          "Start the sum at $r = n$",
          "Put $r = n + s$",
          "Take $(-1)^n$ out, and read off $J_n$",
        ],
        "You may rename the counter only when you know where the sum starts. So the gamma comes before it.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "Write down Bessel's equation and the series of $J_n(x)$. Then prove that $\\dfrac{d}{dx}\\left[x^nJ_n(x)\\right] = x^nJ_{n-1}(x)$.",
      guide: [
        [1, "$x^2y'' + xy' + (x^2 - n^2)y = 0$"],
        [
          1,
          "$J_n = \\displaystyle\\sum_{r=0}^{\\infty}\\dfrac{(-1)^r}{r!\\,\\Gamma(n+r+1)}\\left(\\dfrac x2\\right)^{n+2r}$",
        ],
        [
          1,
          "$x^nJ_n = \\displaystyle\\sum\\dfrac{(-1)^r}{r!\\,\\Gamma(n+r+1)}\\,\\dfrac{x^{2n+2r}}{2^{n+2r}}$",
        ],
        [1, "The derivative brings down $2n + 2r = 2(n + r)$"],
        [1, "$\\Gamma(n+r+1) = (n+r)\\,\\Gamma(n+r)$, so $n + r$ cancels"],
        [
          1,
          "$x^n\\displaystyle\\sum\\dfrac{(-1)^r}{r!\\,\\Gamma(n-1+r+1)}\\left(\\dfrac x2\\right)^{n-1+2r} = x^nJ_{n-1}$",
        ],
      ],
    }),
    () => ({
      ask: "You know $J_{1/2} = \\sqrt{\\dfrac{2}{\\pi x}}\\sin x$ and $J_{-1/2} = \\sqrt{\\dfrac{2}{\\pi x}}\\cos x$. Find $J_{3/2}(x)$ and $J_{5/2}(x)$.",
      guide: [
        [1, "$J_{n+1} = \\dfrac{2n}{x}J_n - J_{n-1}$"],
        [1, "$n = \\frac12$: $J_{3/2} = \\dfrac1xJ_{1/2} - J_{-1/2}$"],
        [
          1,
          "$J_{3/2} = \\sqrt{\\dfrac{2}{\\pi x}}\\left(\\dfrac{\\sin x}{x} - \\cos x\\right)$",
        ],
        [1, "$n = \\frac32$: $J_{5/2} = \\dfrac3xJ_{3/2} - J_{1/2}$"],
        [
          1,
          "$J_{5/2} = \\sqrt{\\dfrac{2}{\\pi x}}\\left(\\dfrac{3 - x^2}{x^2}\\sin x - \\dfrac3x\\cos x\\right)$",
        ],
      ],
    }),
  ],
  past: {
    test: ["e41a82d0-23a9-4606-a8ae-428dae629c85"],
    final: [
      "d125da64-46cb-4dd9-9b48-ecf573665d24",
      "32317723-6dfc-4fb8-9afc-e6ff318ab048",
      "a8f64813-b8d6-4984-a029-fac61c555dba",
      "e12a694c-e7dd-40de-9de6-9adf8f27d22d",
    ],
  },
};
export default lesson;

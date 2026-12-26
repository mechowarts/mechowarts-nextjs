import {
  dot,
  graph,
  line,
  placeIn,
  text,
  type Graph,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { tidy } from "./parts";

const PI = Math.PI;
const phi = (u: number) => 2 / (4 + u * u);

const above: Graph = { at: [40, 40, 600, 130], x: [-6.3, 6.3], y: [0, 1.2] };
const below: Graph = { at: [40, 236, 600, 130], x: [0, 8], y: [0, 0.6] };
const onBelow = placeIn(below);
/** The bars of the series when the pulse comes back after `period`. */
const bars = (period: number, part: string) =>
  Array.from({ length: 13 }, (_, n) => (2 * PI * n) / period)
    .filter((u) => u < 7.7)
    .map((u) =>
      line(...onBelow(u, 0), ...onBelow(u, phi(u)), {
        part,
        only: true,
        tone: "action",
      }),
    );
const pulse = (centre: number, part?: string) => ({
  f: (x: number) => Math.exp(-2 * Math.abs(x - centre)),
  from: Math.max(-6.2, centre - 1.45),
  to: Math.min(6.2, centre + 1.45),
  part,
  only: part ? true : undefined,
});

const box: Graph = { at: [50, 90, 230, 230], x: [0, 2.3], y: [-0.3, 1.2] };
const onBox = placeIn(box);
const lesson: Lesson = {
  id: "fourier-integral",
  course: "Math 2227",
  title: "Fourier integrals and integral equations",
  topics: ["Finite transformation"],
  asked:
    "In every final from 2019 to 2023, once or twice, for 5 or 6 marks each. You use a transform to find an integral, solve an integral equation, or prove the convolution theorem.",
  recap: "write",
  stages: {
    merge: {
      label:
        "Above, a pulse that comes back after a period. Below, one bar for each wave in it. The longer the period, the closer the bars. Without a period, the bars become a curve.",
      draw: [
        graph({
          ...above,
          curves: [
            pulse(0),
            pulse(-3, "short"),
            pulse(3, "short"),
            pulse(-6, "short"),
            pulse(6, "short"),
            pulse(-6, "long"),
            pulse(6, "long"),
          ],
        }),
        text(255, 50, "f(x)"),
        graph({
          ...below,
          xName: "u",
          yMarks: [[0.5, "½"]],
          curves: [{ f: phi, part: "curve", only: true, tone: "action" }],
        }),
        bars(3, "short"),
        bars(6, "long"),
        text(400, 262, "how much of each wave", { small: true }),
      ],
    },
    pair: {
      steps: [
        "There: $\\varphi(u) = \\displaystyle\\int_0^{\\infty} f(x)\\cos ux\\,dx$",
        "Back: $f(x) = \\dfrac2\\pi\\displaystyle\\int_0^{\\infty} \\varphi(u)\\cos ux\\,du$",
        "The same with $\\sin ux$ in both",
        "Some books put $\\sqrt{2/\\pi}$ in both: another $\\varphi$, the same $f$",
      ],
    },
    example: {
      steps: [
        "${\\varphi(u) = \\displaystyle\\int_0^{\\infty} e^{-2x}\\cos ux\\,dx}$",
        "${\\varphi(u) = \\dfrac{2}{4 + u^2}}$",
        "Back: ${e^{-2x} = \\dfrac2\\pi\\displaystyle\\int_0^{\\infty} \\dfrac{2\\cos ux}{4 + u^2}\\,du}$",
        "${\\displaystyle\\int_0^{\\infty} \\dfrac{\\cos ux}{4 + u^2}\\,du = \\dfrac\\pi4 e^{-2x}}$",
      ],
    },
    box: {
      label:
        "On the left, phi is one for u below one, and zero after that. On the right, the function f that belongs to it. It swings and dies away.",
      draw: [
        graph({
          ...box,
          xName: "u",
          xMarks: [[1, "1"]],
          yMarks: [[1, "1"]],
          curves: [
            { f: () => 1, from: 0, to: 1, part: "phi" },
            { f: () => 0, from: 1, to: 2, part: "phi" },
          ],
        }),
        line(...onBox(1, 0), ...onBox(1, 1), {
          part: "phi",
          tone: "soft",
          dashed: true,
        }),
        dot(...onBox(1, 0), { part: "phi" }),
        text(170, 60, "φ(u)", { part: "phi" }),
        graph({
          at: [375, 90, 270, 230],
          x: [0, 14],
          y: [-0.22, 0.8],
          xName: "x",
          curves: [
            {
              f: (x) => (x < 1e-6 ? 2 / PI : (2 * Math.sin(x)) / (PI * x)),
              part: "f",
              tone: "action",
            },
          ],
        }),
        text(480, 130, "f(x)", { part: "f", tone: "action" }),
      ],
    },
    proof: {
      steps: [
        "${\\displaystyle\\iint f(u)\\,g(x-u)\\,e^{-isx}\\,du\\,dx}$",
        "Swap the order: integrate over $x$ first",
        "Put $y = x - u$: ${e^{-isx} = e^{-isu}e^{-isy}}$",
        "${= \\displaystyle\\int f(u)e^{-isu}du \\cdot \\int g(y)e^{-isy}dy}$",
        "${= F(s) \\cdot G(s)}$",
      ],
    },
    parseval: {
      steps: [
        "${\\dfrac2\\pi\\displaystyle\\int_0^{\\infty}\\varphi^2\\,du = \\int_0^{\\infty} f^2\\,dx}$",
        "Right: ${\\displaystyle\\int_0^{\\infty} e^{-4x}\\,dx = \\dfrac14}$",
        "${\\dfrac2\\pi\\displaystyle\\int_0^{\\infty}\\dfrac{4\\,du}{(4 + u^2)^2} = \\dfrac14}$",
        "${\\displaystyle\\int_0^{\\infty}\\dfrac{du}{(4 + u^2)^2} = \\dfrac{\\pi}{32}}$",
      ],
    },
    write: {
      steps: [
        "Write the pair, with cosine or with sine",
        "Transform $e^{-kx}$: ${\\dfrac{k}{k^2 + u^2}}$ or ${\\dfrac{u}{k^2 + u^2}}$",
        "Go back, and find the integral",
        "Integral equation: the right side is $\\varphi$",
        "Convolution: swap, then ${y = x - u}$",
        "Parseval: ${\\dfrac2\\pi\\displaystyle\\int \\varphi\\gamma\\,du = \\int fg\\,dx}$",
      ],
    },
  },
  scenes: [
    {
      id: "merge",
      title: "From bars to a curve",
      lines: [
        {
          say: "A Fourier series needs a function that repeats. Each bar below shows how much of one wave is in it.",
          cue: "merge:short",
        },
        {
          say: "Let the pulse come back later. Then more waves fit into the period, and the bars lie closer together.",
          cue: "merge:long",
        },
        {
          say: "If it never comes back, the bars become a curve. So the sum over n becomes an integral over u.",
          text: "If it never comes back, the bars become a curve. So the sum over $n$ becomes an integral over $u$.",
          cue: "merge:curve",
        },
      ],
    },
    {
      id: "pair",
      title: "There and back",
      lines: [
        {
          say: "For x above zero, you may use only cosines or only sines, as in a half range series.",
          text: "For $x > 0$, you may use only cosines or only sines, as in a half range series.",
          cue: "pair:0",
        },
        {
          say: "The first integral asks how much of each wave is in f. Its answer is the transform, phi of u.",
          text: "The first integral asks how much of each wave is in $f$. Its answer is the transform, $\\varphi(u)$.",
          cue: "pair:1",
        },
        {
          say: "The second adds up all the waves again. This is the Fourier integral of f. The two over pi belongs to the pair, so do not lose it.",
          text: "The second adds up all the waves again. This is the **Fourier integral** of $f$. The $2/\\pi$ belongs to the pair, so do not lose it.",
          cue: "pair:4",
        },
      ],
    },
    {
      id: "example",
      title: "A hard integral for free",
      lines: [
        {
          say: "Take f as e to the minus two x. Go there first. This integral is easy.",
          text: "Take $f = e^{-2x}$. Go there first. This integral is easy.",
          cue: "example:2",
        },
        {
          say: "Now go back. The result must be the f you started with.",
          text: "Now go back. The result must be the $f$ you started with.",
          cue: "example:3",
        },
        {
          say: "Divide by the numbers in front. You get an integral that is hard to do in any direct way.",
          cue: "example:4",
        },
      ],
      stop: {
        question:
          "With sines, $e^{-2x}$ has the transform $\\dfrac{u}{4 + u^2}$. What is $\\displaystyle\\int_0^{\\infty} \\dfrac{u\\sin ux}{4 + u^2}\\,du$ for $x > 0$?",
        choices: [
          "$\\dfrac\\pi2 e^{-2x}$",
          "$\\dfrac2\\pi e^{-2x}$",
          "$\\dfrac\\pi4 e^{-2x}$",
          "$e^{-2x}$",
        ],
        answer: 0,
        because:
          "The way back says $e^{-2x} = \\dfrac2\\pi\\displaystyle\\int_0^{\\infty} \\dfrac{u\\sin ux}{4 + u^2}\\,du$. Multiply both sides by $\\dfrac\\pi2$.",
      },
    },
    {
      id: "equation",
      title: "When f is inside the integral",
      lines: [
        {
          say: "In an integral equation, you know the result, and you look for the f inside.",
          text: "In an integral equation, you know the result, and you look for the $f$ inside.",
          cue: "box:phi",
          formula: "\\int_0^{\\infty} f(x)\\cos ux\\,dx = \\varphi(u)",
        },
        {
          say: "Look at the left side. It is the way there. So the given right side is just phi, and you only go back.",
          text: "Look at the left side. It is the way there. So the given right side is just $\\varphi$, and you only go back.",
          cue: "box:phi",
          formula:
            "f(x) = \\dfrac2\\pi\\int_0^{\\infty}\\varphi(u)\\cos ux\\,du",
        },
        {
          say: "Here phi is one up to u equals one, and then zero. So the integral stops at one.",
          text: "Here $\\varphi$ is 1 up to $u = 1$, and then 0. So the integral stops at 1.",
          cue: "box:phi,f",
          formula:
            "f(x) = \\dfrac2\\pi\\int_0^1\\cos ux\\,du = \\dfrac{2\\sin x}{\\pi x}",
        },
      ],
      stop: {
        question:
          "Solve $\\displaystyle\\int_0^{\\infty} f(x)\\sin ux\\,dx = e^{-u}$ for $f$. What is the first line?",
        choices: [
          "$f(x) = \\dfrac2\\pi\\displaystyle\\int_0^{\\infty} e^{-u}\\cos ux\\,du$",
          "$f(x) = \\dfrac2\\pi\\displaystyle\\int_0^{\\infty} e^{-u}\\sin ux\\,du$",
          "$f(x) = \\displaystyle\\int_0^{\\infty} e^{-x}\\sin ux\\,dx$",
          "Differentiate both sides by $x$",
        ],
        answer: 1,
        because:
          "The left side is the sine transform, so go back with sine too, over $u$, and with $\\dfrac2\\pi$. If the right side has a $u$ in it, you integrate by parts.",
      },
    },
    {
      id: "tools",
      title: "Two theorems",
      lines: [
        {
          say: "The convolution of f and g slides one over the other. Its transform is simply the product of the two transforms.",
          text: "The convolution of $f$ and $g$ slides one over the other. Its transform is simply the product of the two transforms.",
          cue: "proof:1",
          formula: "f*g = \\int_{-\\infty}^{\\infty} f(u)\\,g(x - u)\\,du",
        },
        {
          say: "For the proof, swap the order of the two integrals. Then call x minus u a new letter, y.",
          text: "For the proof, swap the order of the two integrals. Then call $x - u$ a new letter, $y$.",
          cue: "proof:3",
        },
        {
          say: "The power of e splits, and so the double integral falls apart into two single ones.",
          text: "The power of $e$ splits, and so the double integral falls apart into two single ones.",
          cue: "proof:5",
        },
        {
          say: "Parseval's theorem compares squares. You may add up f squared or phi squared, whichever is easier.",
          text: "Parseval's theorem compares squares. You may add up $f^2$ or $\\varphi^2$, whichever is easier.",
          cue: "parseval:4",
          formula: "f = e^{-2x}, \\quad \\varphi = \\dfrac{2}{4 + u^2}",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Write the pair first. Choose the sine if you see a sine in the question.",
          cue: "write:1",
        },
        {
          say: "To find an integral, transform a power of e, and go back.",
          text: "To find an integral, transform a power of $e$, and go back.",
          cue: "write:3",
        },
        {
          say: "To solve an integral equation, only go back.",
          cue: "write:4",
        },
        {
          say: "For the convolution, swap the integrals, and put in y. For squares or products, use Parseval.",
          text: "For the convolution, swap the integrals, and put in $y$. For squares or products, use Parseval.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const k = rand.of([2, 3, 4, 5]);
    const u = rand.of([1, 2, 3]);
    const q = rand.of([3, 4]);
    return [
      number(
        `$f(x) = e^{-${k}x}$ for $x > 0$. How big is its cosine transform $\\varphi(u) = \\displaystyle\\int_0^{\\infty} f(x)\\cos ux\\,dx$ at $u = ${u}$? Give a decimal number.`,
        k / (k * k + u * u),
        "",
        `$\\varphi(u) = \\dfrac{k}{k^2 + u^2} = \\dfrac{${k}}{${k * k} + ${u * u}} = ${tidy(k / (k * k + u * u), 3)}$.`,
      ),
      number(
        `$\\displaystyle\\int_0^{\\infty} \\dfrac{\\cos ux}{${k * k} + u^2}\\,du = \\dfrac{\\pi}{${2 * k}}e^{-${k}x}$ for $x \\ge 0$. How big is $\\displaystyle\\int_0^{\\infty} \\dfrac{du}{${k * k} + u^2}$? Give a decimal number.`,
        PI / (2 * k),
        "",
        `Put in $x = 0$. Then $\\cos ux = 1$ and $e^0 = 1$, so the integral is $\\dfrac{\\pi}{${2 * k}} = ${tidy(PI / (2 * k), 3)}$.`,
      ),
      sort(
        rand,
        "Which pair do you use?",
        {
          "The cosine pair": [
            "$\\displaystyle\\int_0^{\\infty} \\dfrac{\\cos ux}{9 + u^2}\\,du$",
            "$f$ continued as an even function",
          ],
          "The sine pair": [
            "$\\displaystyle\\int_0^{\\infty} \\dfrac{u\\sin ux}{9 + u^2}\\,du$",
            "$f$ continued as an odd function",
          ],
        },
        "The wave under the integral tells you the pair. Cosines are even, and sines are odd.",
      ),
      choice(
        rand,
        "$\\displaystyle\\int_0^{\\infty} f(x)\\cos ux\\,dx$ is 3 for $u < 2$, and 0 for $u > 2$. What is $f(x)$?",
        [
          "$\\dfrac{6\\sin 2x}{\\pi x}$",
          "$\\dfrac{3\\sin 2x}{x}$",
          "$\\dfrac{6\\cos 2x}{\\pi x}$",
          "$\\dfrac{6\\sin 2x}{\\pi}$",
        ],
        "$f(x) = \\dfrac2\\pi\\displaystyle\\int_0^2 3\\cos ux\\,du = \\dfrac6\\pi\\left[\\dfrac{\\sin ux}{x}\\right]_0^2$. You integrate over $u$, so $x$ comes below.",
      ),
      number(
        `$e^{-${q}x}$ has the cosine transform $\\dfrac{${q}}{${q * q} + u^2}$. Use Parseval: how big is $\\displaystyle\\int_0^{\\infty} \\dfrac{du}{(${q * q} + u^2)^2}$? Give a decimal number.`,
        PI / (4 * q ** 3),
        "",
        `$\\displaystyle\\int_0^{\\infty} e^{-${2 * q}x}\\,dx = \\dfrac{1}{${2 * q}}$ is equal to $\\dfrac2\\pi \\cdot ${q * q} \\cdot I$. So $I = \\dfrac{\\pi}{${4 * q ** 3}} = ${tidy(PI / (4 * q ** 3), 4)}$.`,
      ),
      order(
        rand,
        "Prove the convolution theorem. What comes first?",
        [
          "Write the transform of $f*g$ as a double integral",
          "Swap the order of the integrals",
          "Put $y = x - u$ in the inner one",
          "Split $e^{-isx}$ into $e^{-isu}$ and $e^{-isy}$",
          "Read off $F(s)$ times $G(s)$",
        ],
        "The swap lets you do $x$ first while $u$ is fixed. Only then does $y = x - u$ help.",
      ),
    ];
  },
  written: [
    (rand) => {
      const a = rand.of([2, 3, 5]);
      return {
        ask: `Solve the integral equation $\\displaystyle\\int_0^{\\infty} f(x)\\cos ux\\,dx = \\begin{cases} ${a} - u, & 0 \\le u < ${a} \\\\ 0, & u > ${a} \\end{cases}$`,
        guide: [
          [
            1,
            "Name it: the left side is the Fourier cosine transform of $f$, so the right side is $\\varphi(u)$",
          ],
          [
            1,
            `The way back: $f(x) = \\dfrac2\\pi\\displaystyle\\int_0^{\\infty} \\varphi(u)\\cos ux\\,du = \\dfrac2\\pi\\int_0^{${a}} (${a} - u)\\cos ux\\,du$`,
          ],
          [
            1,
            `By parts: $\\left[(${a} - u)\\dfrac{\\sin ux}{x}\\right]_0^{${a}} + \\dfrac1x\\displaystyle\\int_0^{${a}} \\sin ux\\,du$`,
          ],
          [
            1,
            `The bracket is 0 at both ends. The rest is $\\dfrac{1 - \\cos ${a}x}{x^2}$`,
          ],
          [1, `$f(x) = \\dfrac2\\pi\\cdot\\dfrac{1 - \\cos ${a}x}{x^2}$`],
        ],
      };
    },
    (rand) => {
      const [k, a] = rand.of([
        [2, 1],
        [2, 3],
        [3, 1],
      ]);
      const wave = a === 1 ? "\\sin u" : `\\sin ${a}u`;
      return {
        ask: `Let $f = e^{-${k}x}$, and let $g = 1$ for $0 < x < ${a}$ and $g = 0$ for $x > ${a}$. Find both cosine transforms. Then use Parseval to find $\\displaystyle\\int_0^{\\infty} \\dfrac{${wave}}{u(${k * k} + u^2)}\\,du$.`,
        guide: [
          [
            1,
            `$\\varphi = \\displaystyle\\int_0^{\\infty} e^{-${k}x}\\cos ux\\,dx = \\dfrac{${k}}{${k * k} + u^2}$`,
          ],
          [
            1,
            `$\\gamma = \\displaystyle\\int_0^{${a}} \\cos ux\\,dx = \\dfrac{${wave}}{u}$`,
          ],
          [
            1,
            "Parseval: $\\dfrac2\\pi\\displaystyle\\int_0^{\\infty} \\varphi\\gamma\\,du = \\int_0^{\\infty} f g\\,dx$",
          ],
          [
            1,
            `Right side: $\\displaystyle\\int_0^{${a}} e^{-${k}x}\\,dx = \\dfrac{1 - e^{-${k * a}}}{${k}}$`,
          ],
          [
            1,
            `$\\dfrac2\\pi \\cdot ${k} \\cdot I$ is the left side, so $I = \\dfrac{\\pi}{${2 * k * k}}\\left(1 - e^{-${k * a}}\\right)$`,
          ],
        ],
      };
    },
  ],
  past: {
    test: ["062dfc0a-dcde-4db3-a747-2416c7e8da49"],
    final: [
      "307ddd1c-3c29-4a66-b70e-fa24ea288d50",
      "062dfc0a-dcde-4db3-a747-2416c7e8da49",
      "77fb98d2-e350-4258-a611-bb4c6b1d3718",
      "5294957f-4b10-45c7-b9dc-30cf4552abb5",
      "19829d8b-d9ce-495c-a9b3-3576900428a0",
    ],
  },
};
export default lesson;

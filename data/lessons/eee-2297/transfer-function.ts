import {
  arrow,
  box,
  coil,
  dot,
  graph,
  line,
  path,
  resistor,
  source,
  text,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { adder, axes, condenser, feedback, pole, zero } from "./parts";

/** The voltage divider: a resistor, and beside the output a resistor and a capacitor. */
const divider = (r1: string, r2: string, c: string) => [
  source(80, 90, 240, "V_i", { down: true, part: "in" }),
  resistor(80, 90, 240, r1, { part: "one" }),
  dot(320, 90),
  resistor(320, 90, 240, r2, { down: true, part: "two" }),
  line(320, 90, 460, 90, { part: "two" }),
  condenser(460, 90, 240, c, { part: "two" }),
  line(460, 90, 600, 90, { part: "out", tone: "action" }),
  dot(600, 90, { part: "out", tone: "action" }),
  text(625, 210, "V_o", { part: "out", tone: "action" }),
  line(80, 330, 600, 330),
  dot(600, 330),
];

const lesson: Lesson = {
  id: "transfer-function",
  course: "EEE 2297",
  title: "Transfer function: from a circuit to its output",
  topics: ["System transfer function"],
  asked:
    "In all nine finals, some years in several parts, for 2 to 5 marks each, but in no class test so far. Define it, find it for a circuit, then use it for an output.",
  recap: "write",
  stages: {
    through: {
      label:
        "X of s goes into a box H of s, and Y of s comes out. Below, an impulse goes in, and the curve h of t comes out.",
      draw: [
        text(70, 90, "X(s)", { part: "x" }),
        arrow(120, 90, 236, 90, { part: "x" }),
        box(240, 30, 200, 120, "H(s)", { part: "box" }),
        arrow(444, 90, 560, 90, { part: "y", tone: "action" }),
        text(610, 90, "Y(s)", { part: "y", tone: "action" }),
        axes({ at: [40, 260, 170, 110], x: [0, 1], y: [0, 1] }),
        arrow(90, 370, 90, 270, { part: "kick" }),
        text(110, 290, "δ(t)", { part: "kick", at: "start" }),
        graph({
          at: [430, 260, 190, 110],
          x: [0, 4],
          y: [0, 1],
          curves: [{ f: (t) => Math.exp(-t), part: "answer", tone: "action" }],
        }),
        text(510, 285, "h(t)", {
          part: "answer",
          tone: "action",
          at: "start",
        }),
      ],
    },
    circuit: {
      label:
        "A source feeds a resistor of two ohms. After it, a resistor of two ohms and a capacitor of one farad lie side by side. The output is the voltage across them.",
      draw: divider("2", "2", "1/s"),
    },
    series: {
      label:
        "A source feeds a resistor R, a coil s L and a capacitor one over s C, one after the other. The output is the voltage across the capacitor.",
      draw: [
        source(80, 90, 240, "V_i", { down: true, part: "in" }),
        resistor(80, 90, 190, "R", { part: "one" }),
        coil(270, 90, 190, "sL", { part: "one" }),
        condenser(460, 90, 240, "1/sC", { part: "two" }),
        dot(460, 90),
        line(460, 90, 600, 90, { part: "out", tone: "action" }),
        dot(600, 90, { part: "out", tone: "action" }),
        text(625, 210, "V_o", { part: "out", tone: "action" }),
        line(80, 330, 600, 330),
        dot(600, 330),
      ],
    },
    branches: {
      label:
        "A current source feeds two branches side by side, Z one and Z two. The current in Z two is the output.",
      draw: [
        source(110, 90, 240, "I_0", { down: true, part: "in" }),
        line(110, 90, 500, 90),
        line(110, 330, 500, 330),
        line(310, 90, 310, 150, { part: "one" }),
        box(275, 150, 70, 120, "Z_1", { part: "one" }),
        line(310, 270, 310, 330, { part: "one" }),
        line(500, 90, 500, 150, { part: "two" }),
        box(465, 150, 70, 120, "Z_2", { part: "two" }),
        line(500, 270, 500, 330, { part: "two" }),
        arrow(580, 130, 580, 290, { part: "two", tone: "action" }),
        text(600, 210, "I_2", { part: "two", tone: "action", at: "start" }),
      ],
    },
    output: {
      label:
        "The output starts at five, falls below zero, and comes back to zero from below.",
      draw: graph({
        at: [80, 60, 530, 280],
        x: [0, 2.4],
        y: [-1.5, 5.5],
        xName: "t (s)",
        yMarks: [5],
        curves: [
          {
            f: (t) => 10 * Math.exp(-4 * t) - 5 * Math.exp(-2 * t),
            tone: "action",
            part: "y",
          },
        ],
      }),
    },
    step: {
      label:
        "The answer to a step. It rises to one. At one time constant it is at 63 percent, and at four it has settled.",
      draw: [
        graph({
          at: [80, 70, 530, 260],
          x: [0, 5.6],
          y: [0, 1.2],
          xName: "t",
          xMarks: [
            [1, "τ"],
            [4, "4τ"],
          ],
          yMarks: [1],
          curves: [
            { f: () => 1, dashed: true, tone: "soft" },
            { f: (t) => 1 - Math.exp(-t), tone: "action", part: "y" },
          ],
        }),
        line(174.6, 330, 174.6, 193, { dashed: true, part: "tau" }),
        text(200, 215, "63%", { part: "tau", at: "start" }),
        line(458.6, 330, 458.6, 117, { dashed: true, part: "end" }),
        text(480, 180, "settled", { part: "end", at: "start" }),
      ],
    },
    map: {
      label:
        "The plane of s with a cross at minus four, and a small circle at zero.",
      draw: [
        axes({
          at: [70, 60, 520, 300],
          x: [-6, 2],
          y: [-2, 2],
          xName: "σ",
          yName: "jω",
        }),
        pole(200, 210, { part: "pole", tone: "action" }),
        text(200, 165, "pole", { part: "pole", tone: "action" }),
        text(200, 250, "−4", { part: "pole", small: true }),
        zero(460, 210, { part: "zero", tone: "action" }),
        text(490, 165, "zero", {
          part: "zero",
          tone: "action",
          at: "start",
        }),
      ],
    },
    blocks: {
      label:
        "Above, two blocks in a row. Below, two blocks side by side, whose outputs are added.",
      draw: [
        arrow(60, 70, 146, 70, { part: "row" }),
        box(150, 30, 130, 80, "G_1", { part: "row" }),
        arrow(284, 70, 366, 70, { part: "row" }),
        box(370, 30, 130, 80, "G_2", { part: "row" }),
        arrow(504, 70, 610, 70, { part: "row" }),
        path("M60 280H140", { part: "side" }),
        arrow(140, 280, 236, 220, { part: "side" }),
        arrow(140, 280, 236, 340, { part: "side" }),
        box(240, 175, 130, 80, "G_1", { part: "side" }),
        box(240, 300, 130, 80, "G_2", { part: "side" }),
        arrow(374, 220, 482, 264, { part: "side" }),
        arrow(374, 340, 482, 296, { part: "side" }),
        adder(506, 280, { part: "side" }),
        arrow(532, 280, 610, 280, { part: "side" }),
      ],
    },
    loop: {
      label:
        "A loop. The input X meets the signal that comes back, which is subtracted. The rest goes through G and becomes Y. Y goes back through H.",
      draw: feedback("G", "H"),
    },
    write: {
      steps: [
        "$H = Y(s)/X(s)$, starting values zero",
        "Circuit: $sL$, $1/(sC)$, then a divider",
        "$h(t)$ is the inverse of $H(s)$",
        "Same power on top: divide first",
        "Output: $Y = HX$, partial fractions",
        "Feedback: $G/(1 + GH)$",
      ],
    },
  },
  scenes: [
    {
      id: "ratio",
      title: "One ratio says it all",
      lines: [
        {
          say: "A filter, an amplifier, a motor: each one turns an input into an output. The transfer function says how, for every input.",
          cue: "through:x,box,y",
        },
        {
          say: "It is the transform of the output over the transform of the input, with all starting values zero.",
          cue: "through:x,box,y",
          formula: "H(s) = \\dfrac{Y(s)}{X(s)}",
        },
        {
          say: "Put in an impulse. Its transform is one, so what comes out is H itself. In time, that is the impulse response.",
          cue: "through:kick,box,answer",
          formula: "h(t) \\;\\leftrightarrow\\; H(s)",
        },
      ],
    },
    {
      id: "circuit",
      title: "From a circuit",
      lines: [
        {
          say: "In a circuit, give every part its value in s. Then it is only a voltage divider.",
          cue: "circuit:in,one,two,out",
          formula: "H = \\dfrac{Z_2}{Z_1 + Z_2}",
        },
        {
          say: "First join the two parts beside the output. Two and one over s in parallel give this.",
          text: "First join the two parts beside the output. $2$ and $1/s$ in parallel give this.",
          cue: "circuit:two",
          formula: "Z_2 = \\dfrac{2 \\cdot 1/s}{2 + 1/s} = \\dfrac{2}{2s + 1}",
        },
        {
          say: "Put it into the divider, and clean it up. Leave s without a number in front.",
          cue: "circuit:one,two,out",
          formula: "H = \\dfrac{2}{4s + 4} = \\dfrac{0.5}{s + 1}",
        },
        {
          say: "With a coil in the loop too, the way is the same. Multiply top and bottom by s C, and the bottom gets a square of s.",
          cue: "series:in,one,two,out",
          formula: "H = \\dfrac{1}{LCs^2 + RCs + 1}",
        },
        {
          say: "If a current splits into two branches, use the current divider. Here the other branch stands on top.",
          cue: "branches:in,one,two",
          formula: "\\dfrac{I_2}{I_0} = \\dfrac{Z_1}{Z_1 + Z_2}",
        },
      ],
      stop: {
        question:
          "A current $I_0$ splits into a resistor of 3 Ω and a coil of 2 H. What is $I_{coil}/I_0$?",
        choices: [
          "$\\dfrac{2s}{2s + 3}$",
          "$\\dfrac{3}{2s}$",
          "$\\dfrac{3}{2s + 3}$",
          "$\\dfrac{1}{2s + 3}$",
        ],
        answer: 2,
        because:
          "The other branch stands on top, so the 3. Check it: at $s = 0$ the coil is a wire, and all the current goes there.",
      },
    },
    {
      id: "use",
      title: "Use it",
      lines: [
        {
          say: "Now every output is a product. This input dies out with e to the minus two t.",
          text: "Now every output is a product. The input is $e^{-2t}u(t)$.",
          cue: "through:x,box,y",
          formula: "Y = \\dfrac{5s}{s + 4} \\cdot \\dfrac{1}{s + 2}",
        },
        {
          say: "Partial fractions take you back to time. One part belongs to the input, the other to the system.",
          cue: "output",
          formula: "y(t) = \\left(10e^{-4t} - 5e^{-2t}\\right)u(t)",
        },
        {
          say: "For the impulse response, look at the powers first. Here top and bottom are equal, so divide. That leaves an impulse.",
          cue: "through:kick,box",
          formula:
            "\\begin{gathered}\\tfrac{5s}{s + 4} = 5 - \\tfrac{20}{s + 4} \\\\ h(t) = 5\\delta(t) - 20e^{-4t}u(t)\\end{gathered}",
        },
        {
          say: "A system of first order has one time constant. It settles after four of them, and rises in two point two.",
          cue: "step:tau,end,y",
          formula: "\\dfrac{a}{s + a}: \\quad \\tau = \\dfrac{1}{a}",
        },
        {
          say: "What makes the bottom zero is called a pole. What makes the top zero is called a zero. They are marked like this.",
          cue: "map:pole,zero",
          formula: "H = \\dfrac{5s}{s + 4}",
        },
      ],
      stop: {
        question:
          "A unit step goes in, and $3e^{-2t}u(t)$ comes out. What is $H(s)$?",
        choices: [
          "$\\dfrac{3s}{s + 2}$",
          "$\\dfrac{3}{s + 2}$",
          "$\\dfrac{3}{s(s + 2)}$",
          "$\\dfrac{s + 2}{3}$",
        ],
        answer: 0,
        because:
          "$Y = 3/(s + 2)$ and $X = 1/s$. Dividing by $1/s$ is multiplying by $s$. $3/(s + 2)$ alone would be right for an impulse at the input.",
      },
    },
    {
      id: "blocks",
      title: "Blocks and loops",
      lines: [
        {
          say: "In a block diagram, blocks in a row are multiplied. Blocks side by side are added.",
          cue: "blocks:row,side",
          formula: "G_1G_2 \\qquad G_1 + G_2",
        },
        {
          say: "In a loop the output goes back, and is subtracted from the input.",
          cue: "loop:back",
          formula: "Y = G\\,(X - HY)",
        },
        {
          say: "Solve that for Y. With several loops, start with the inner one, turn it into one block, and go outwards.",
          cue: "loop:ahead,back",
          formula: "\\dfrac{Y}{X} = \\dfrac{G}{1 + GH}",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "The definition needs its condition: all starting values are zero. Without it you lose a mark.",
          cue: "write:1",
        },
        {
          say: "Draw the circuit in s, and write the divider before you put in numbers.",
          cue: "write:2",
        },
        {
          say: "For the impulse response, go back from H. If the powers are equal, divide first.",
          cue: "write:4",
        },
        {
          say: "For any other input, multiply, then split. A loop has plus at the bottom when the signal is subtracted.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const speed = rand.of([10, 20, 40, 80]);
    const [a, b] = rand.of([
      [4, 2],
      [5, 3],
      [6, 4],
      [8, 4],
    ]);
    const k = rand.of([4, 6, 7]);
    const g = rand.of([0.5, 0.2, 0.1]);
    const c = rand.of([2, 3, 5]);
    const gain = rand.of([3, 5, 8]);
    const slow = rand.of([1, 2, 4]);
    const m = rand.of([3, 5, 7]);
    return [
      number(
        `A system has $H(s) = \\dfrac{${speed}}{s + ${speed}}$. How long does it take to settle to 2%, in milliseconds?`,
        4000 / speed,
        "ms",
        `$\\tau = 1/${speed}$ s $= ${1000 / speed}$ ms, and it settles after $4\\tau$.`,
      ),
      number(
        `$H(s) = \\dfrac{${k}s}{s + ${a}}$, and the input is $e^{-${b}t}u(t)$. The output is $A e^{-${a}t} + B e^{-${b}t}$. How big is $A$?`,
        (k * a) / (a - b),
        "",
        `$Y = \\dfrac{${k}s}{(s + ${a})(s + ${b})}$. Cover $(s + ${a})$, and put in $s = -${a}$: $\\dfrac{-${k * a}}{-${a - b}} = ${(k * a) / (a - b)}$.`,
      ),
      choice(
        rand,
        `$G(s) = \\dfrac{${gain}}{s + ${slow}}$ gets a feedback of 1, which is subtracted. What is the transfer function now?`,
        [
          `$\\dfrac{${gain}}{s + ${slow + gain}}$`,
          `$\\dfrac{${gain}}{s + ${slow}} + 1$`,
          `$\\dfrac{${gain}}{s + ${slow} - ${gain}}$`,
          `$\\dfrac{${gain}}{(s + ${slow})^2}$`,
        ],
        `$\\dfrac{G}{1 + G} = \\dfrac{${gain}}{s + ${slow} + ${gain}}$. The minus sign would belong to a feedback that is added.`,
      ),
      number(
        `A circuit has the input impedance $Z(s) = \\dfrac{1}{${c}s + ${g}}$. It is a capacitor beside a resistor. How big is the resistor, in ohms?`,
        1 / g,
        "Ω",
        `$1/Z = ${c}s + ${g}$. Side by side, $sC$ and $1/R$ are added. So $C = ${c}$ F and $R = 1/${g} = ${1 / g}$ Ω.`,
      ),
      choice(
        rand,
        `$H(s) = \\dfrac{s}{s + ${m}}$. What is the impulse response?`,
        [
          `$\\delta(t) - ${m}e^{-${m}t}u(t)$`,
          `$\\delta(t) + ${m}e^{-${m}t}u(t)$`,
          `$-${m}e^{-${m}t}u(t)$`,
          `$t\\,e^{-${m}t}u(t)$`,
        ],
        `Divide first: $\\dfrac{s}{s + ${m}} = 1 - \\dfrac{${m}}{s + ${m}}$. The 1 is an impulse, which many forget.`,
      ),
      sort(
        rand,
        "$H(s) = \\dfrac{(s + 2)(s - 3)}{s(s + 5)}$. Pole or zero?",
        { Pole: ["$s = 0$", "$s = -5$"], Zero: ["$s = -2$", "$s = 3$"] },
        "Poles make the bottom zero, zeros make the top zero. The sign turns around: $s + 5$ is zero at $-5$.",
      ),
      order(
        rand,
        "How do you find the output of a circuit for a given input?",
        [
          "Write all parts with their values in $s$",
          "Find $H(s)$ with a divider",
          "Multiply it by $X(s)$, the transform of the input",
          "Split into partial fractions, and go back to time",
        ],
        "$H$ belongs to the circuit alone. So it is found first, and then it works for every input.",
      ),
    ];
  },
  written: [
    (rand) => {
      const [r1, r2, c, k, a] = rand.of([
        [2, 2, 0.5, 1, 2],
        [2, 2, 0.1, 5, 10],
        [1, 0.25, 1, 1, 5],
      ]);
      const end = k / a;
      return {
        ask: "Define the transfer function. For the circuit, find $H(s) = V_o/V_i$, the impulse response, and the output when $v_i = u(t)$ V.",
        guide: [
          [
            1,
            "Transform of the output over transform of the input, with all starting values zero",
          ],
          [
            1,
            `Divider with $Z_2 = ${r2} \\parallel \\dfrac{1}{${c === 1 ? "" : c}s}$: $H(s) = \\dfrac{${k}}{s + ${a}}$`,
          ],
          [1, `$h(t) = ${k === 1 ? "" : k}e^{-${a}t}u(t)$`],
          [
            1,
            `$V_o = \\dfrac{${k}}{s(s + ${a})}$, so $v_o(t) = ${end}(1 - e^{-${a}t})u(t)$ V`,
          ],
        ],
        figure: {
          label: `A source feeds a resistor of ${r1} ohms. After it, a resistor of ${r2} ohms and a capacitor of ${c} farads lie side by side, and the output is the voltage across them.`,
          draw: divider(`${r1} Ω`, `${r2} Ω`, `${c} F`),
        },
      };
    },
    (rand) => {
      const [k, a] = rand.of([
        [6, 2],
        [4, 1],
        [9, 1],
      ]);
      const sum = k + a;
      return {
        ask: "Find $Y(s)/X(s)$ of the block diagram. Where is its pole? Find $y(t)$ when $x$ is a unit step.",
        guide: [
          [1, `Inner loop: $\\dfrac{1/s}{1 + ${a}/s} = \\dfrac{1}{s + ${a}}$`],
          [
            1,
            `Outer loop: $\\dfrac{${k}/(s + ${a})}{1 + ${k}/(s + ${a})} = \\dfrac{${k}}{s + ${sum}}$`,
          ],
          [1, `One pole at $s = -${sum}$`],
          [
            1,
            `$Y = \\dfrac{${k}}{s(s + ${sum})}$, so $y(t) = ${k / sum}(1 - e^{-${sum}t})u(t)$`,
          ],
        ],
        figure: {
          label: `X goes to a sum, then to a block ${k}, to a second sum, and to a block one over s, whose output is Y. Y goes back through a block ${a} to the second sum, and directly to the first sum. Both are subtracted.`,
          draw: [
            text(30, 110, "X"),
            arrow(50, 110, 92, 110),
            adder(118, 110),
            text(88, 155, "−"),
            arrow(144, 110, 186, 110),
            box(190, 70, 90, 80, String(k)),
            arrow(284, 110, 326, 110),
            adder(352, 110),
            text(322, 155, "−"),
            arrow(378, 110, 416, 110),
            box(420, 70, 90, 80, "1/s"),
            arrow(514, 110, 630, 110),
            text(655, 110, "Y"),
            dot(550, 110),
            path("M550 110V240"),
            arrow(550, 240, 514, 240),
            box(420, 200, 90, 80, String(a)),
            path("M416 240H352"),
            arrow(352, 240, 352, 137),
            dot(590, 110),
            path("M590 110V350H118"),
            arrow(118, 350, 118, 137),
          ],
        },
      };
    },
  ],
  past: {
    test: [],
    final: [
      "02bd269b-1087-4827-8b45-44b0d22c071e",
      "39067811-b257-49f0-a949-4172a42713c0",
      "2e131cb7-a156-477b-ae14-2b36731088a7",
      "0b51ba79-37c9-432a-b6a6-e27ee7d2bb38",
      "6d40141e-6629-48b3-bd6f-7b513a58ab40",
      "a11d4a5e-d04c-4b87-b576-b7adb8183439",
    ],
  },
};
export default lesson;

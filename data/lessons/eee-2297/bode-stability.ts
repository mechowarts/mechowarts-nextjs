import { arrow, graph, line, placeIn, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { axes, feedback, pole, zero, type Frame } from "./parts";

const wave = (left: number, rate: number, part: string) =>
  graph({
    at: [left, 270, 140, 100],
    x: [0, 5],
    y: [-1, 1],
    curves: [
      {
        f: (t) =>
          (rate > 0 ? 0.12 : 0.9) * Math.exp(rate * t) * Math.sin(5 * t),
        part,
        tone: "action",
      },
    ],
  });
const pair: Frame = {
  at: [90, 50, 470, 320],
  x: [-5, 2],
  y: [-5, 5],
  xName: "σ",
  yName: "jω",
};
const at = placeIn(pair);
const [px, py] = at(-3, 4);
const [zx, zy] = at(0, 0);

const second = (t: number) =>
  1 - Math.exp(-3 * t) * (Math.cos(4 * t) + 0.75 * Math.sin(4 * t));
const steps: Frame = {
  at: [80, 60, 530, 270],
  x: [0, 2],
  y: [0, 1.3],
  xName: "t",
  yMarks: [1],
};
const time = placeIn(steps);
const [peakX, peakY] = time(Math.PI / 4, second(Math.PI / 4));
const [endX, endY] = time(4 / 3, 1);

const lesson: Lesson = {
  id: "bode-stability",
  course: "EEE 2297",
  title: "Poles: stability, damping and frequency response",
  topics: ["System stability and frequency response and application"],
  asked:
    "In seven of the nine finals, for 3 to 6 marks a part, and in three class tests, once for 12 marks. Draw the poles, judge the stability, find the damping or the range of a gain.",
  recap: "write",
  stages: {
    future: {
      label:
        "Above, the plane of s with three pairs of poles: on the left, on the upright axis, and on the right. Below each pair its signal: one dies out, one goes on forever, one grows.",
      draw: [
        axes({
          at: [60, 40, 540, 180],
          x: [-3, 3],
          y: [-2, 2],
          xName: "σ",
        }),
        pole(150, 90, { part: "left", tone: "action" }),
        pole(150, 170, { part: "left", tone: "action" }),
        pole(330, 90, { part: "axis", tone: "action" }),
        pole(330, 170, { part: "axis", tone: "action" }),
        pole(510, 90, { part: "right", tone: "action" }),
        pole(510, 170, { part: "right", tone: "action" }),
        text(350, 30, "jω", { at: "start" }),
        wave(80, -0.7, "left"),
        wave(260, 0, "axis"),
        wave(440, 0.42, "right"),
      ],
    },
    cancel: {
      label:
        "A pole at minus two. On the upright axis, at plus and minus j three, a circle lies on top of each cross.",
      draw: [
        axes(pair),
        pole(...at(-2, 0), { part: "left", tone: "action" }),
        [3, -3].map((y) => [
          pole(...at(0, y), { part: "gone" }),
          zero(...at(0, y), { part: "gone" }),
        ]),
        text(at(0, 3)[0] + 24, at(0, 3)[1], "j3", {
          part: "gone",
          at: "start",
          small: true,
        }),
        text(at(0, -3)[0] + 24, at(0, -3)[1], "−j3", {
          part: "gone",
          at: "start",
          small: true,
        }),
        text(at(-2, 0)[0], at(-2, 0)[1] + 38, "−2", {
          part: "left",
          small: true,
        }),
      ],
    },
    pair: {
      label:
        "One pair of poles at minus three, plus and minus j four. A line from zero to the upper pole is omega n long. Its angle to the left is theta.",
      draw: [
        axes(pair),
        pole(px, py, { part: "pole", tone: "action" }),
        pole(px, at(-3, -4)[1], { part: "pole", tone: "action" }),
        text(px - 24, py, "−3 + j4", {
          part: "pole",
          at: "end",
          small: true,
        }),
        line(zx, zy, px + 8, py + 10, { part: "far", tone: "action" }),
        text(378, 120, "ω_n", { part: "far", tone: "action", at: "end" }),
        text(335, 191, "θ", { part: "angle" }),
      ],
    },
    kinds: {
      head: ["$\\zeta$", "Poles", "Name"],
      rows: [
        ["$0$", "$\\pm j\\omega_n$", "undamped"],
        ["${0 < \\zeta < 1}$", "complex pair", "underdamped"],
        ["$1$", "two equal", "critical"],
        ["${\\zeta > 1}$", "two real", "overdamped"],
      ],
    },
    step: {
      label:
        "The answer to a step. It goes over one, has its peak at t p, and is settled at t s.",
      draw: [
        graph({
          ...steps,
          curves: [
            { f: () => 1, dashed: true, tone: "soft" },
            { f: second, tone: "action", part: "y" },
          ],
        }),
        line(peakX, 330, peakX, peakY, { part: "peak", dashed: true }),
        text(peakX, 358, "t_p", { part: "peak", small: true }),
        text(peakX, 65, "M_p", { part: "over", tone: "action" }),
        line(endX, 330, endX, endY, { part: "end", dashed: true }),
        text(endX, 358, "t_s", { part: "end", small: true }),
      ],
    },
    loop: {
      label:
        "A loop with one block: K over s, times s plus two, times s plus four. The output is subtracted from the input.",
      draw: feedback(["K", "s(s+2)(s+4)"]),
    },
    routh: {
      head: ["Row", "", ""],
      rows: [
        ["$s^3$", "$1$", "$8$"],
        ["$s^2$", "$6$", "$K$"],
        ["$s^1$", "$(6 \\cdot 8 - K)/6$", ""],
        ["$s^0$", "$K$", ""],
      ],
    },
    bode: {
      label:
        "A Bode plot. The size in decibels is flat until the frequency of the pole, and then falls along a straight line.",
      draw: [
        graph({
          at: [110, 60, 490, 280],
          x: [0, 4],
          y: [-45, 6],
          yMarks: [0, -20, -40],
          curves: [
            {
              f: (d) => -10 * Math.log10(1 + 100 ** (d - 1.7)),
              tone: "action",
              part: "size",
            },
          ],
        }),
        text(130, 30, "dB", { at: "start" }),
        arrow(318, 200, 318, 106, { part: "pole" }),
        text(318, 222, "pole", { part: "pole" }),
        text(480, 130, "−20 dB", { part: "fall", at: "start", small: true }),
        text(480, 162, "per decade", {
          part: "fall",
          at: "start",
          small: true,
        }),
      ],
    },
    write: {
      steps: [
        "Map: $\\times$ for poles, $\\circ$ for zeros",
        "Stable: all poles on the left",
        "$s^2 + 2\\zeta\\omega_ns + \\omega_n^2$ gives $\\zeta$ and $\\omega_n$",
        "$t_p = \\pi/\\omega_d$, $\\;t_s = 4/(\\zeta\\omega_n)$",
        "$1 + GH = 0$, all numbers positive",
        "$s^3 + as^2 + bs + c$ needs $ab > c$",
      ],
    },
  },
  scenes: [
    {
      id: "future",
      title: "Will it calm down?",
      lines: [
        {
          say: "Kick a system once, and leave it alone. If it calms down again, it is stable.",
          cue: "future:left,axis,right",
        },
        {
          say: "The poles tell you that. Each pole of H puts one exponential into the answer.",
          cue: "future:left,axis,right",
          formula: "\\dfrac{1}{s - p} \\;\\to\\; e^{pt}",
        },
        {
          say: "A pole on the left has a negative real part. Its term dies out. With all poles there the system is stable: a bounded input always gives a bounded output.",
          cue: "future:left",
        },
        {
          say: "A single pair on the j omega axis swings forever, and never grows. That is marginally stable.",
          cue: "future:axis",
        },
        {
          say: "On the right the answer grows without end. One pole there is enough to make the system unstable.",
          cue: "future:right",
        },
        {
          say: "If a zero lies on a pole, the two cancel. Draw both in your map, and write that only the other poles are left.",
          cue: "cancel:gone,left",
          formula: "\\dfrac{s^2 + 9}{(s + 2)(s^2 + 9)} = \\dfrac{1}{s + 2}",
        },
      ],
      stop: {
        question:
          "A system has poles at $-1$, $-4$ and $+0.5$, and a zero at $-2$. Is it stable?",
        choices: [
          "Yes, most of its poles are on the left",
          "Yes, the zero on the left holds it",
          "No, because of the pole at $+0.5$",
          "It is marginally stable",
        ],
        answer: 2,
        because:
          "The term $e^{0.5t}$ grows, however fast the others die out. Zeros only change how big each term is.",
      },
    },
    {
      id: "damping",
      title: "How much does it swing?",
      lines: [
        {
          say: "Many systems have two poles. Compare the bottom of H with this form.",
          cue: "pair:pole",
          formula:
            "\\begin{gathered}s^2 + 6s + 25 \\\\ s^2 + 2\\zeta\\omega_n s + \\omega_n^2\\end{gathered}",
        },
        {
          say: "Omega n is the distance of the poles from zero, here five. Zeta is the damping, here zero point six.",
          cue: "pair:pole,far,angle",
          formula: "\\zeta = \\cos\\theta = \\dfrac{6}{2 \\cdot 5} = 0.6",
        },
        {
          say: "Zeta gives the damping its name. Between zero and one the system swings, but the swing dies out.",
          cue: "kinds:2",
        },
        {
          say: "At one or above there is no overshoot at all.",
          cue: "kinds",
        },
      ],
      stop: {
        question:
          "The bottom of $H$ is $s^2 + 10s + 16$. How does the system answer to a step?",
        choices: [
          "It goes over the final value, then settles",
          "It climbs to the final value without overshoot",
          "It swings forever",
          "It grows without end",
        ],
        answer: 1,
        because:
          "$\\omega_n = 4$ and $2\\zeta\\omega_n = 10$, so $\\zeta = 1.25$. It is overdamped, with the poles $-2$ and $-8$.",
      },
    },
    {
      id: "step",
      title: "Read the step response",
      lines: [
        {
          say: "A few values describe the swing. The imaginary part of the poles gives the time of the peak.",
          cue: "step:peak,y",
          formula:
            "t_p = \\dfrac{\\pi}{\\omega_d} = \\dfrac{\\pi}{4} = 0.79 \\text{ s}",
        },
        {
          say: "The rise time also needs the angle theta from the map, in radians. Here it is zero point nine three.",
          cue: "pair:far,angle,pole",
          formula:
            "t_r = \\dfrac{\\pi - \\theta}{\\omega_d} = \\dfrac{2.21}{4} = 0.55 \\text{ s}",
        },
        {
          say: "The real part gives the time to settle within two percent.",
          cue: "step:end,y",
          formula:
            "t_s = \\dfrac{4}{\\zeta\\omega_n} = \\dfrac{4}{3} = 1.33 \\text{ s}",
        },
        {
          say: "The overshoot depends only on zeta. Here it is about ten percent.",
          cue: "step:over,y",
          formula: "M_p = e^{-\\pi\\zeta/\\sqrt{1 - \\zeta^2}} = 9.5\\%",
        },
      ],
    },
    {
      id: "gain",
      title: "How big may K be?",
      lines: [
        {
          say: "Often a gain K is still open. Close the loop first. Its poles are where one plus G H is zero.",
          cue: "loop",
          formula: "s^3 + 6s^2 + 8s + K = 0",
        },
        {
          say: "Up to order two it is enough that all the numbers are positive.",
          cue: "loop",
          formula: "s^2 + as + b: \\quad a > 0, \\; b > 0",
        },
        {
          say: "For order three, use the Routh table. The first column must stay positive, so K lies between zero and forty eight.",
          cue: "routh",
          formula: "0 < K < 48",
        },
      ],
      stop: {
        question:
          "The closed loop has the bottom $s^3 + 2s^2 + 3s + K$. When is it stable?",
        choices: ["$K > 0$", "$K < 3$", "For every $K$", "$0 < K < 6$"],
        answer: 3,
        because:
          "$K$ has to be positive, and the product in the middle has to be bigger: $2 \\times 3 > K$.",
      },
    },
    {
      id: "bode",
      title: "Over all frequencies",
      lines: [
        {
          say: "Put j omega in place of s, and H tells you how big each sine comes out. A Bode plot draws that in decibels.",
          text: "Put $j\\omega$ in place of $s$, and $H$ tells you how big each sine comes out. A Bode plot draws that in decibels.",
          cue: "bode:size",
          formula: "20 \\log_{10} |H(j\\omega)|",
        },
        {
          say: "It is flat up to the pole. After that it falls by twenty decibels, each time the frequency gets ten times as high.",
          cue: "bode:pole,fall,size",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Draw the map with a cross for each pole, and a circle for each zero. Then one sentence on where they lie.",
          cue: "write:2",
        },
        {
          say: "For two poles, compare, and name the damping. Then put in the formulas and sketch the step.",
          cue: "write:4",
        },
        {
          say: "For a gain, write the closed loop, and test the numbers of its bottom.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const [a, b] = rand.of([
      [3, 4],
      [4, 3],
      [6, 8],
      [8, 6],
    ]);
    const c = a * a + b * b;
    const wn = Math.sqrt(c);
    const half = rand.of([1, 2, 4]);
    const p = rand.of([2, 3, 4]);
    const q = rand.of([5, 6, 7]);
    const swing = rand.of([2, 4, 5]);
    const root = rand.of([3, 4, 5]);
    return [
      number(
        `The bottom of $H(s)$ is $s^2 + ${2 * a}s + ${c}$. How big is $\\zeta$?`,
        a / wn,
        "",
        `$\\omega_n = \\sqrt{${c}} = ${wn}$, and $2\\zeta\\omega_n = ${2 * a}$. So $\\zeta = ${2 * a}/${2 * wn} = ${a / wn}$.`,
      ),
      sort(
        rand,
        "Look at the bottom of $H(s)$. How does the system behave?",
        {
          Stable: ["$s^2 + 3s + 2$", "$(s + 1)(s^2 + 2s + 5)$"],
          "Marginally stable": ["$s^2 + 16$", "$s(s + 4)$"],
          Unstable: ["$s^2 - 2s + 5$", "$(s + 3)(s - 1)$"],
        },
        "All poles on the left: stable. A single one on the $j\\omega$ axis, also at zero: marginally stable. Any on the right: unstable.",
      ),
      number(
        `The poles are at $-${half} \\pm j3$. After how many seconds is the step response within 2%?`,
        4 / half,
        "s",
        `$t_s = 4/(\\zeta\\omega_n)$, and $\\zeta\\omega_n$ is the distance from the $j\\omega$ axis, here ${half}. So $t_s = ${4 / half}$ s.`,
      ),
      number(
        `The poles are at $-1 \\pm j${swing}$. When is the first peak of the step response, in seconds?`,
        Math.PI / swing,
        "s",
        `$t_p = \\pi/\\omega_d = \\pi/${swing} = ${(Math.PI / swing).toFixed(2)}$ s. Only the imaginary part counts here.`,
      ),
      number(
        `The closed loop has the bottom $s^3 + ${p}s^2 + ${q}s + K$. Below which $K$ is it stable, if $K$ is positive?`,
        p * q,
        "",
        `In the Routh table, $(${p} \\times ${q} - K)/${p}$ must be positive. So $K < ${p * q}$.`,
      ),
      choice(
        rand,
        `The bottom of $H(s)$ is $s^2 + ${2 * root}s + ${root * root}$. What is the damping?`,
        ["Critically damped", "Underdamped", "Overdamped", "Undamped"],
        `$s^2 + ${2 * root}s + ${root * root} = (s + ${root})^2$. Two equal real poles mean $\\zeta = 1$.`,
      ),
      order(
        rand,
        "How do you find the range of $K$ for a stable loop?",
        [
          "Write the closed loop $G/(1 + GH)$",
          "Take its bottom, and put it in order of $s$",
          "Fill the Routh table",
          "Ask for a positive first column",
          "Write the range of $K$",
        ],
        "The open loop says nothing yet. The poles move when the loop closes.",
      ),
    ];
  },
  written: [
    (rand) => {
      const [a, k] = rand.of([
        [2, 10],
        [4, 20],
        [8, 25],
      ]);
      const re = a / 2;
      const im = Math.sqrt(k - re * re);
      const wn = Math.sqrt(k);
      const zeta = re / wn;
      const over = 100 * Math.exp((-Math.PI * re) / im);
      return {
        ask: "Find the transfer function of the loop. Draw its poles, comment on stability and damping, and find peak time, settling time and overshoot. Sketch the step response.",
        guide: [
          [
            1,
            `$\\dfrac{Y}{X} = \\dfrac{G}{1 + G} = \\dfrac{${k}}{s^2 + ${a}s + ${k}}$`,
          ],
          [
            1,
            `Poles at $-${re} \\pm j${im}$, drawn as crosses. Both are on the left: stable`,
          ],
          [
            1,
            `$\\omega_n = \\sqrt{${k}} = ${Number(wn.toFixed(2))}$ rad/s, $\\zeta = ${zeta.toFixed(2)}$: underdamped`,
          ],
          [
            2,
            `$t_p = \\pi/${im} = ${(Math.PI / im).toFixed(2)}$ s, $t_s = 4/${re} = ${4 / re}$ s, $M_p = ${over.toFixed(over < 10 ? 1 : 0)}\\%$`,
          ],
          [
            1,
            "Sketch: from 0 over the final value 1 to the peak, then settling at 1, with the values marked",
          ],
        ],
        figure: {
          label: `A loop. X meets the output, which is subtracted, and goes through ${k} over s times s plus ${a} to Y.`,
          draw: feedback([String(k), `s(s+${a})`]),
        },
      };
    },
    (rand) => {
      const [a, b] = rand.of([
        [1, 3],
        [1, 4],
        [2, 5],
      ]);
      const sum = a + b;
      const product = a * b;
      return {
        ask: "Name three methods to test the stability of a system. For which $K$ is this loop stable?",
        guide: [
          [
            1,
            "Three of these: the map of the poles, Routh, root locus, Bode plot, Nyquist",
          ],
          [
            1,
            `Closed loop: $s(s + ${a})(s + ${b}) + K = s^3 + ${sum}s^2 + ${product}s + K$`,
          ],
          [
            1,
            `Routh table, first column: $1$, $\\;${sum}$, $\\;(${sum * product} - K)/${sum}$, $\\;K$`,
          ],
          [1, `All are positive for $0 < K < ${sum * product}$`],
        ],
        figure: {
          label: `A loop. X meets the output, which is subtracted, and goes through K over s, times s plus ${a}, times s plus ${b}, to Y.`,
          draw: feedback(["K", `s(s+${a})(s+${b})`]),
        },
      };
    },
  ],
  past: {
    test: [
      "9cafeb30-3ea5-4e43-8358-b4232e1f2316",
      "fc0cc982-2079-4037-8f04-9fc69aaabb5c",
      "a5fa8f54-0c87-4585-b5af-6f0dc8b46ae7",
    ],
    final: [
      "6ceff0bb-ae34-4bb6-a601-ef7de25ddcb0",
      "37d6d048-2ac5-4c5b-a70f-9f82125a1377",
      "5346f642-86eb-43c7-a730-087e9d29890b",
      "a0870cb2-b658-4d0b-a798-e039c417f87b",
      "ee1a42db-cacf-4510-ba61-57df7fa816ce",
      "6a9c1ac2-e837-44c3-b7b7-0cc5c6468d0b",
    ],
  },
};
export default lesson;

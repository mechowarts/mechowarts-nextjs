import { arrow, box, graph, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { axes, pieces, sticks, type Frame } from "./parts";

const P = Math.PI;
const sinc = (x: number) => (Math.abs(x) < 1e-9 ? 1 : Math.sin(x) / x);

const trains: Frame = {
  at: [40, 40, 590, 90],
  x: [-10, 10],
  y: [0, 1.3],
  xName: "t",
};
const lines: Frame = {
  at: [40, 210, 590, 130],
  x: [-10, 10],
  y: [-0.3, 1.1],
  xName: "ω",
};
/** A pulse of width 2 around each of these times. */
const pulses = (middles: number[], part: string) =>
  middles.map((at) =>
    pieces(
      trains,
      [
        [at - 1, 0],
        [at - 1, 1],
        [at + 1, 1],
        [at + 1, 0],
      ],
      { part, only: part !== "pulse", tone: "action" },
    ),
  );
const samples = (gap: number, part: string) =>
  sticks(
    lines,
    Array.from({ length: Math.floor(20 / gap) + 1 }, (_, i) => {
      const w = (i - Math.floor(10 / gap)) * gap;
      return [w, sinc(w)] as [number, number];
    }).filter(([w]) => Math.abs(w) <= 10),
    { part, only: true, tone: "action" },
  );

const shape: Frame = {
  at: [40, 60, 590, 240],
  x: [-10, 10],
  y: [-0.3, 1.1],
  xName: "ω",
};

const flat = (left: number): Frame => ({
  at: [left, 80, 230, 220],
  x: [0, 4],
  y: [-1.6, 1.3],
});

const lesson: Lesson = {
  id: "fourier-transform",
  course: "EEE 2297",
  title: "Fourier transform: the spectrum of a single pulse",
  topics: [
    "Fourier transformation-properties",
    "Inverse transform",
    "System transfer function",
    "System response and distortion less systems",
  ],
  asked:
    "In eight of the nine finals, for 2 to 5 marks a part, but in no class test so far. Transform a pulse, prove a property, or find the output of a circuit.",
  recap: "write",
  stages: {
    apart: {
      label:
        "Above, pulses in time. Below, their spectrum. When the pulses are far apart, the lines are close together. For a single pulse they become a curve.",
      draw: [
        axes(trains),
        pulses([-6, 0, 6], "near"),
        pulses([0], "pulse"),
        axes(lines),
        samples(P / 3, "near"),
        samples(P / 9, "far"),
        graph({
          ...lines,
          xName: undefined,
          curves: [{ f: sinc, part: "curve", only: true, tone: "action" }],
        }),
      ],
    },
    pulse: {
      label:
        "The transform of a pulse. It is highest at zero, and crosses zero at two pi over tau, four pi over tau, and so on.",
      draw: [
        graph({
          ...shape,
          curves: [{ f: sinc, tone: "action", part: "curve" }],
        }),
        text(355, 45, "Aτ", { part: "top", at: "start" }),
        text(450, 335, "2π/τ", { part: "zero" }),
        arrow(438, 312, 428, 262, { part: "zero" }),
        text(210, 335, "−2π/τ", { part: "zero" }),
        arrow(228, 312, 241, 262, { part: "zero" }),
      ],
    },
    width: {
      label:
        "Two rows. A long pulse has a narrow spectrum. A short pulse has a wide spectrum.",
      draw: [
        axes({ at: [30, 40, 250, 110], x: [-4, 4], y: [0, 1.3] }),
        pieces(
          { at: [30, 40, 250, 110], x: [-4, 4], y: [0, 1.3] },
          [
            [-4, 0],
            [-2, 0],
            [-2, 1],
            [2, 1],
            [2, 0],
            [4, 0],
          ],
          { part: "long", tone: "action" },
        ),
        graph({
          at: [380, 40, 250, 110],
          x: [-12, 12],
          y: [-0.3, 1.1],
          curves: [{ f: (w) => sinc(2 * w), part: "long", tone: "action" }],
        }),
        axes({ at: [30, 240, 250, 110], x: [-4, 4], y: [0, 1.3], xName: "t" }),
        pieces(
          { at: [30, 240, 250, 110], x: [-4, 4], y: [0, 1.3] },
          [
            [-4, 0],
            [-0.5, 0],
            [-0.5, 1],
            [0.5, 1],
            [0.5, 0],
            [4, 0],
          ],
          { part: "short", tone: "action" },
        ),
        graph({
          at: [380, 240, 250, 110],
          x: [-12, 12],
          y: [-0.3, 1.1],
          xName: "ω",
          curves: [{ f: (w) => sinc(w / 2), part: "short", tone: "action" }],
        }),
      ],
    },
    pairs: {
      head: ["In time", "In frequency"],
      rows: [
        ["$\\delta(t)$", "$1$"],
        ["${\\delta(t - t_0)}$", "$e^{-j\\omega t_0}$"],
        ["$e^{-at}u(t)$", "$1/(a + j\\omega)$"],
        ["$\\cos \\omega_0t$", "two impulses of $\\pi$, at $\\pm\\omega_0$"],
      ],
    },
    rules: {
      head: ["In time", "In frequency"],
      rows: [
        ["$af_1 + bf_2$", "$aF_1 + bF_2$"],
        ["$f(t - t_0)$", "$F(\\omega)\\,e^{-j\\omega t_0}$"],
        ["$f(t)\\,e^{j\\omega_0t}$", "$F(\\omega - \\omega_0)$"],
        ["$df/dt$", "$j\\omega F(\\omega)$"],
        ["$x * h$", "$X(\\omega)H(\\omega)$"],
      ],
    },
    through: {
      label:
        "X of omega goes into a box H of omega. The product of both comes out as Y of omega.",
      draw: [
        text(70, 200, "X(ω)", { part: "in" }),
        arrow(120, 200, 226, 200, { part: "in" }),
        box(230, 135, 180, 130, "H(ω)", { part: "box" }),
        arrow(414, 200, 510, 200, { part: "out", tone: "action" }),
        text(595, 200, "X(ω)H(ω)", { part: "out", tone: "action" }),
      ],
    },
    clean: {
      label:
        "Left, the size of H is a flat line at K. Right, the angle of H is a straight line that goes down from zero.",
      draw: [
        graph({
          ...flat(60),
          y: [0, 1.6],
          xName: "ω",
          curves: [{ f: () => 1, part: "size", tone: "action" }],
        }),
        text(130, 55, "|H|", { part: "size" }),
        text(250, 130, "K", { part: "size", tone: "action" }),
        graph({
          ...flat(400),
          xName: "ω",
          curves: [{ f: (w) => -0.36 * w, part: "angle", tone: "action" }],
        }),
        text(465, 55, "angle", { part: "angle" }),
        text(490, 285, "slope −t_d", { part: "angle", tone: "action" }),
      ],
    },
    write: {
      steps: [
        "$F(\\omega) = \\int f(t)\\,e^{-j\\omega t}dt$",
        "Pulse: $A\\tau\\,\\text{Sa}(\\omega\\tau/2)$, zero at $2\\pi/\\tau$",
        "Output: $Y = HX$, then partial fractions",
        "$1/(a + j\\omega) \\;\\to\\; e^{-at}u(t)$",
        "No distortion: $H = Ke^{-j\\omega t_d}$",
        "$\\int f^2dt = \\frac{1}{2\\pi}\\int |F|^2d\\omega$",
      ],
    },
  },
  scenes: [
    {
      id: "apart",
      title: "From lines to a curve",
      lines: [
        {
          say: "A train of pulses has a spectrum of lines. Their distance is two pi over the period.",
          cue: "apart:near",
          formula: "\\omega_0 = \\dfrac{2\\pi}{T}",
        },
        {
          say: "Now let the pulses move apart. The period grows, so the lines come closer together.",
          cue: "apart:pulse,far",
        },
        {
          say: "In the end only one pulse is left. It never repeats, and the lines melt into one curve. That is the Fourier transform.",
          cue: "apart:pulse,curve",
          formula:
            "F(\\omega) = \\displaystyle\\int_{-\\infty}^{\\infty} f(t)\\,e^{-j\\omega t}\\,dt",
        },
        {
          say: "So the series is for signals that repeat, and the transform is for signals that don't. This one takes you back.",
          cue: "apart:pulse,curve",
          formula:
            "f(t) = \\dfrac{1}{2\\pi}\\displaystyle\\int_{-\\infty}^{\\infty} F(\\omega)\\,e^{j\\omega t}\\,d\\omega",
        },
      ],
    },
    {
      id: "pulse",
      title: "One pulse",
      lines: [
        {
          say: "Transform a pulse of height A and width tau. The integral only runs over the pulse.",
          cue: "pulse:curve,top",
          formula:
            "\\displaystyle\\int_{-\\tau/2}^{\\tau/2} A\\,e^{-j\\omega t}dt = A\\tau\\,\\dfrac{\\sin(\\omega\\tau/2)}{\\omega\\tau/2}",
        },
        {
          say: "It is highest at zero, where it equals the area of the pulse. The first zero comes at two pi over tau.",
          cue: "pulse:top,zero,curve",
        },
        {
          say: "Make the pulse short, and its spectrum gets wide. This is why fast data needs a lot of bandwidth.",
          cue: "width:short",
        },
      ],
      stop: {
        question:
          "A pulse gets half as long. What happens to the first zero of its spectrum?",
        choices: [
          "It moves to half the frequency",
          "It stays where it is",
          "It disappears",
          "It moves to twice the frequency",
        ],
        answer: 3,
        because:
          "The first zero is at $2\\pi/\\tau$. Half the $\\tau$ gives twice the frequency: short in time is wide in frequency.",
      },
    },
    {
      id: "rules",
      title: "Pairs and rules",
      lines: [
        {
          say: "Four pairs are worth knowing by heart. An impulse holds all frequencies equally, and a cosine holds only its own.",
          cue: "pairs",
        },
        {
          say: "Then the rules. A delay changes only the phase, and not the size.",
          cue: "rules:2",
        },
        {
          say: "To prove it, call t minus t zero x. The factor with t zero does not depend on x, so it comes out in front.",
          text: "To prove it, call $t - t_0 = x$. The factor with $t_0$ does not depend on $x$, so it comes out in front.",
          cue: "rules:2",
          formula:
            "\\textstyle\\int f(x)e^{-j\\omega(x + t_0)}dx = e^{-j\\omega t_0}F(\\omega)",
        },
        {
          say: "Parseval's theorem says that the energy is the same on both sides. So the spectrum shows where the energy sits.",
          cue: "pulse:curve",
          formula:
            "\\displaystyle\\int_{-\\infty}^{\\infty} f^2dt = \\dfrac{1}{2\\pi}\\int_{-\\infty}^{\\infty} |F|^2d\\omega",
        },
      ],
    },
    {
      id: "system",
      title: "Through a system",
      lines: [
        {
          say: "The best rule is this one: convolution in time is a simple product in frequency. So multiply by H.",
          cue: "through",
          formula: "Y(\\omega) = H(\\omega)\\,X(\\omega)",
        },
        {
          say: "An example. This input dies out with e to the minus two t, and goes into an R C circuit.",
          text: "An example. This input, $6e^{-2t}u(t)$, goes into an RC circuit with $RC$ = 1 s.",
          cue: "through:in,box",
          formula:
            "Y = \\dfrac{1}{1 + j\\omega} \\cdot \\dfrac{6}{2 + j\\omega}",
        },
        {
          say: "Split it into partial fractions. Each one is a pair that you know, so you can go back to time.",
          text: "Split it into partial fractions. Each one is a pair that you know. So $y = 6e^{-t} - 6e^{-2t}$.",
          cue: "through:out",
          formula: "\\dfrac{6}{1 + j\\omega} - \\dfrac{6}{2 + j\\omega}",
        },
        {
          say: "Which system does not distort? The output may be bigger or later, but it has to keep its shape.",
          cue: "clean",
          formula: "y(t) = K\\,x(t - t_d)",
        },
        {
          say: "So H must have the same size for all frequencies, and its angle must be a straight line through zero.",
          cue: "clean:size,angle",
          formula: "H(\\omega) = K\\,e^{-j\\omega t_d}",
        },
      ],
      stop: {
        question: "Which system passes every signal without distortion?",
        choices: [
          "$H = \\dfrac{3}{1 + j\\omega}$",
          "$H = 3e^{-j2\\omega}$",
          "$H = 3j\\omega$",
          "$H = 3e^{-j\\omega^2}$",
        ],
        answer: 1,
        because:
          "Its size is always 3, and its angle $-2\\omega$ is a straight line. So the signal comes out three times as big, 2 s later.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Start from the definition, and put in the limits of your signal.",
          cue: "write:1",
        },
        {
          say: "For a pulse, use the sampling function, and mark the first zeros in the sketch.",
          cue: "write:2",
        },
        {
          say: "For a circuit, find H, transform the input, multiply, and split into partial fractions.",
          cue: "write:3",
        },
        {
          say: "Then go back to time with this pair.",
          cue: "write:4",
        },
        {
          say: "Two short questions come often: the conditions for no distortion, and Parseval's theorem.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const high = rand.of([2, 5, 10]);
    const wide = rand.of([2, 4]);
    const milli = rand.of([1, 2, 5]);
    const a = rand.of([1, 2]);
    const b = a + rand.of([1, 2]);
    const force = rand.of([4, 8, 12]);
    const gain = rand.of([2, 5]);
    const delay = rand.of([3, 4]);
    return [
      number(
        `A pulse is ${high} V high and ${wide} s long, with its middle at zero. How big is $F(0)$?`,
        high * wide,
        "",
        `At $\\omega = 0$ the transform is the area of the signal: $${high} \\times ${wide} = ${high * wide}$.`,
      ),
      number(
        `A pulse is ${milli} ms long. At which frequency, in Hz, does its spectrum have the first zero?`,
        1000 / milli,
        "Hz",
        `$\\omega = 2\\pi/\\tau$ means $f = 1/\\tau = 1/${milli}$ ms $= ${1000 / milli}$ Hz.`,
      ),
      sort(
        rand,
        "Series or transform?",
        {
          "Fourier series": [
            "A square wave that never stops",
            "The spectrum has separate lines",
          ],
          "Fourier transform": ["A single pulse", "The spectrum is one curve"],
        },
        "A signal that repeats can hold only multiples of one frequency. A signal that doesn’t repeat can hold all of them.",
      ),
      order(
        rand,
        "$v_i(t) = 5e^{-t}u(t)$ goes into a circuit. How do you find $v_o(t)$?",
        [
          "Find $H(\\omega)$ of the circuit and $V_i(\\omega)$ of the input",
          "Multiply them to get $V_o(\\omega)$",
          "Split $V_o$ into partial fractions",
          "Go back to time, one term after the other",
        ],
        "In frequency the convolution is only a product. The work is in the way back.",
      ),
      number(
        `$F(\\omega) = \\dfrac{${force}}{(${a} + j\\omega)(${b} + j\\omega)} = \\dfrac{A}{${a} + j\\omega} + \\dfrac{B}{${b} + j\\omega}$. How big is $A$?`,
        force / (b - a),
        "",
        `Cover its factor, and put $j\\omega = -${a}$ into the rest: $${force}/(${b} - ${a}) = ${force / (b - a)}$.`,
      ),
      choice(
        rand,
        `$H(\\omega) = ${gain}e^{-j${delay}\\omega}$. What does it do to a signal?`,
        [
          `It makes it ${gain} times as big and ${delay} s later`,
          `It makes it ${delay} times as big and ${gain} s later`,
          `It makes it ${gain} times as big and ${delay} s earlier`,
          `It removes all frequencies above ${delay} rad/s`,
        ],
        `The size ${gain} is the same for all frequencies. The angle $-${delay}\\omega$ is a delay of ${delay} s. There is no distortion.`,
      ),
      choice(
        rand,
        "A signal is delayed. What happens to $|F(\\omega)|$?",
        [
          "Nothing, only the phase changes",
          "It moves to higher frequencies",
          "It gets smaller",
          "It gets wider",
        ],
        "The factor $e^{-j\\omega t_0}$ has the size 1. So the delay turns the phase, and leaves the size alone.",
      ),
    ];
  },
  written: [
    (rand) => {
      const high = rand.of([2, 5, 10]);
      const long = rand.of([2, 4]);
      const n = long / 2;
      const nw = n === 1 ? "" : String(n);
      const frame: Frame = {
        at: [70, 70, 540, 230],
        x: [-long, long],
        y: [0, 1.4 * high],
        xName: "t (s)",
        xMarks: [-n, n],
      };
      return {
        ask: "Find the Fourier transform of the pulse, and sketch its size. Where are its first zeros?",
        guide: [
          [
            1,
            `$F(\\omega) = \\int_{-${n}}^{${n}} ${high}\\,e^{-j\\omega t}\\,dt$`,
          ],
          [
            1,
            `$= \\frac{${high}}{j\\omega}(e^{j${nw}\\omega} - e^{-j${nw}\\omega}) = \\frac{${2 * high}\\sin ${nw}\\omega}{\\omega}$`,
          ],
          [
            1,
            `$F(0) = ${high * long}$, the area. First zeros at $\\omega = \\pm\\pi${n === 1 ? "" : `/${n}`}$ rad/s`,
          ],
          [
            1,
            "Sketch of $|F|$: a high part in the middle, and smaller ones to both sides, with the zeros marked",
          ],
        ],
        figure: {
          label: `A pulse, ${high} high, from minus ${n} to ${n} seconds.`,
          draw: [
            axes(frame),
            pieces(
              frame,
              [
                [-long, 0],
                [-n, 0],
                [-n, high],
                [n, high],
                [n, 0],
                [long, 0],
              ],
              { tone: "action" },
            ),
            text(355, 100, String(high), { at: "start" }),
          ],
        },
      };
    },
    (rand) => {
      const a = rand.of([2, 3]);
      const k = rand.of([4, 10]);
      const r = k / (a - 1);
      const tidy = Number(r.toFixed(2));
      return {
        ask: `A circuit has $H(\\omega) = \\dfrac{1}{1 + j\\omega}$. Its input is $v_i(t) = ${k}e^{-${a}t}u(t)$ V. Find $v_o(t)$ with the Fourier transform. Does this circuit distort? Why?`,
        guide: [
          [1, `$V_i(\\omega) = \\dfrac{${k}}{${a} + j\\omega}$`],
          [
            1,
            `$V_o = HV_i = \\dfrac{${k}}{(1 + j\\omega)(${a} + j\\omega)} = \\dfrac{${tidy}}{1 + j\\omega} - \\dfrac{${tidy}}{${a} + j\\omega}$`,
          ],
          [1, `$v_o(t) = ${tidy}(e^{-t} - e^{-${a}t})u(t)$ V`],
          [
            1,
            "It distorts: $|H| = 1/\\sqrt{1 + \\omega^2}$ is not the same for all frequencies, and its angle is not a straight line",
          ],
        ],
      };
    },
  ],
  past: {
    test: [],
    final: [
      "5a9d79fe-6421-49ea-b487-ef74d818bb73",
      "ba3707aa-a53b-407f-8c4f-4c6226ad434e",
      "4eaa9fa4-8e0a-4ef8-860b-1c991e2a1059",
      "b7bdd17b-0c71-475e-b26d-6a9a9e338781",
      "41319ebd-b20d-4acc-93e0-9eb1081a22cb",
      "d0b24182-7bcc-4673-ba52-a71e1f8378d5",
    ],
  },
};
export default lesson;

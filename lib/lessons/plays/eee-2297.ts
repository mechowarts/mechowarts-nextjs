import {
  area,
  axes,
  pieces,
  pole,
  type Frame,
} from "@/data/lessons/eee-2297/parts";
import { arrow, dot, graph, line, placeIn, text } from "../draw";
import type { Play } from "../types";

const near = (a: number, b: number, room = 0.01) => Math.abs(a - b) <= room;

/** The biggest number that divides two frequencies, in halves of a hertz. */
function common(a: number, b: number) {
  let [x, y] = [Math.round(a * 2), Math.round(b * 2)];
  while (y) [x, y] = [y, x % y];
  return x / 2;
}

const number = (value: number) =>
  String(Number(value.toFixed(2))).replace("-", "−");
/** A number with its sign, to go behind another one. */
const signed = (value: number) =>
  `${value < 0 ? "−" : "+"} ${number(Math.abs(value))}`;

const toothFrame: Frame = {
  at: [40, 90, 590, 230],
  x: [-5, 5],
  y: [0, 2.4],
  xName: "t",
  xMarks: [-4, -3, -2, -1, 1, 2, 3, 4],
};
const builtFrame: Frame = {
  at: [60, 60, 560, 300],
  x: [0, 5],
  y: [-5, 5],
  xName: "t",
  xMarks: [2, 4],
  yMarks: [-4, 4],
};

/** How a second order system answers a step of 1. */
const stepOf = (zeta: number, w: number) => (t: number) => {
  if (zeta < 0.9999) {
    const wd = w * Math.sqrt(1 - zeta * zeta);
    return (
      1 -
      Math.exp(-zeta * w * t) *
        (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t))
    );
  }
  if (zeta < 1.0001) return 1 - (1 + w * t) * Math.exp(-w * t);
  const root = w * Math.sqrt(zeta * zeta - 1);
  const [a, b] = [zeta * w - root, zeta * w + root];
  return 1 - (b * Math.exp(-a * t) - a * Math.exp(-b * t)) / (b - a);
};
const overshoot = (zeta: number) =>
  zeta >= 1 ? 0 : Math.exp((-Math.PI * zeta) / Math.sqrt(1 - zeta * zeta));
const named = (zeta: number) =>
  zeta === 0
    ? "undamped"
    : near(zeta, 1, 0.001)
      ? "critically damped"
      : zeta < 1
        ? "underdamped"
        : "overdamped";

/** A square wave of period 1, from its first `n` waves. */
function squareSum(n: number, fade: number) {
  const weights = Array.from({ length: n }, (_, i) => {
    const order = 2 * i + 1;
    const x = (Math.PI * order) / (2 * n + 1);
    return (
      (4 / (Math.PI * order)) *
      (1 - fade / 100 + (fade / 100) * (Math.sin(x) / x))
    );
  });
  const sum = (t: number) =>
    weights.reduce(
      (all, high, i) => all + high * Math.sin(2 * Math.PI * (2 * i + 1) * t),
      0,
    );
  let top = 0;
  let first = 0;
  for (let i = 1; i <= 500; i++) {
    const value = sum(i / 2000);
    top = Math.max(top, value);
    if (!first && value >= 0.9) first = i / 2000;
  }
  // From -0.9 to 0.9, in percent of the period.
  return {
    sum,
    peak: Math.max(0, (top - 1) * 50),
    rise: first ? 200 * first : 50,
  };
}

/** The size of H of an RC low pass filter at a harmonic of 1 Hz. */
const gainOf = (n: number, rc: number) =>
  1 / Math.sqrt(1 + ((2 * Math.PI * n * rc) / 1000) ** 2);
const percent = (value: number) => `${Math.round(100 * value)}%`;

/** By the id of the lesson. */
export const plays: Record<string, Play> = {
  "signal-types": {
    knobs: [
      {
        id: "a",
        name: "First wave",
        unit: "Hz",
        from: 0.5,
        to: 4,
        step: 0.5,
        start: 2,
      },
      {
        id: "b",
        name: "Second wave",
        unit: "Hz",
        from: 0.5,
        to: 4,
        step: 0.5,
        start: 4,
      },
    ],
    goals: [
      {
        ask: "Make a sum of two different waves that repeats once every second.",
        hint: "The biggest number that divides both frequencies has to be 1, as with 2 and 3.",
        done: ({ a, b }) => a !== b && common(a, b) === 1,
      },
      {
        ask: "Now both waves have to be faster than 1 Hz, but the sum may repeat only every 2 seconds.",
        hint: "The biggest common part has to be 0.5 Hz. Try one whole number, and one with a half.",
        done: ({ a, b }) => a > 1 && b > 1 && common(a, b) === 0.5,
      },
    ],
    show: ({ a, b }) => {
      const period = 1 / common(a, b);
      const frame: Frame = {
        at: [40, 60, 590, 230],
        x: [0, 4],
        y: [-2, 2],
        xName: "s",
        xMarks: [
          [1, ""],
          [2, ""],
          [3, ""],
        ],
      };
      const [end] = placeIn(frame)(period, 0);
      return {
        label: `The sum of a ${a} hertz wave and a ${b} hertz wave. It repeats after ${number(period)} seconds.`,
        draw: [
          graph({
            ...frame,
            curves: [
              {
                f: (t) =>
                  Math.sin(2 * Math.PI * a * t) + Math.sin(2 * Math.PI * b * t),
                tone: "action",
              },
            ],
          }),
          line(end, 60, end, 380, { dashed: true }),
          arrow(end - 2, 360, 42, 360),
          text(
            Math.min(end + 20, 480),
            period > 2.9 ? 325 : 360,
            `T = ${number(period)} s`,
            { at: "start" },
          ),
        ],
        read: [
          ["Waves", `${a} Hz and ${b} Hz`],
          ["Period of the sum", `${number(period)} s`],
        ],
      };
    },
  },

  "signal-operations": {
    knobs: [
      {
        id: "a",
        name: "Factor before t",
        from: -2,
        to: 2,
        step: 0.5,
        start: 1,
      },
      { id: "b", name: "Shift", from: -4, to: 4, step: 1, start: 0 },
    ],
    goals: [
      {
        ask: "The dashed signal runs from 0 to 2. Make the new one run from 1 to 2.",
        hint: "It has to be half as wide, so the factor is 2. Then set the bracket to zero at $t = 1$.",
        done: ({ a, b }) => a === 2 && b === -2,
      },
      {
        ask: "Now flip it, at its old width. The jump has to come at $t = 1$, and the end at $t = 3$.",
        hint: "The factor is $-1$. The jump comes when the bracket is 2, so $-1 + \\text{shift} = 2$.",
        done: ({ a, b }) => a === -1 && b === 3,
      },
      {
        ask: "Make it start at $t = -4$ and jump at $t = 0$.",
        hint: "It is twice as wide now, so the factor is 0.5.",
        done: ({ a, b }) => a === 0.5 && b === 2,
      },
    ],
    show: ({ a, b }) => {
      const inside =
        (a === 0 ? "" : a === 1 ? "t" : a === -1 ? "−t" : `${number(a)}t`) +
        (b === 0 ? (a ? "" : "0") : ` ${signed(b)}`);
      const height = (t: number) => {
        const at = a * t + b;
        return at >= 0 && at <= 2 ? at : NaN;
      };
      const start = -b / a;
      const jump = (2 - b) / a;
      const place = placeIn(toothFrame);
      const seen = a !== 0 && Math.abs(jump) <= 5;
      return {
        label:
          a === 0
            ? "With a factor of zero the signal does not change any more."
            : `The new signal starts from zero at ${number(start)} and jumps at ${number(jump)}.`,
        draw: [
          axes(toothFrame),
          pieces(
            toothFrame,
            [
              [0, 0],
              [2, 2],
              [2, 0],
            ],
            { dashed: true, tone: "soft" },
          ),
          graph({
            ...toothFrame,
            xName: undefined,
            xMarks: [],
            curves: [{ f: height, tone: "action" }],
          }),
          seen
            ? line(...place(jump, 0), ...place(jump, 2), { tone: "action" })
            : [],
          text(335, 30, `y(t) = x(${inside.trim()})`, { tone: "action" }),
        ],
        read:
          a === 0
            ? [["Factor 0", "the time stands still"]]
            : [
                ["Zero end", `t = ${number(start)}`],
                ["Jump", `t = ${number(jump)}`],
              ],
      };
    },
  },

  "elementary-signals": {
    knobs: [
      {
        id: "a",
        name: "Number before u(t)",
        from: 0,
        to: 4,
        step: 1,
        start: 0,
      },
      {
        id: "b",
        name: "Number before r(t)",
        from: -2,
        to: 2,
        step: 1,
        start: 1,
      },
      {
        id: "c",
        name: "Number before r(t − 2)",
        from: -4,
        to: 4,
        step: 1,
        start: 0,
      },
    ],
    goals: [
      {
        ask: "Build a voltage that rises from 0 to 4 in two seconds, and then stays at 4.",
        hint: "The slope is 2 at first. At $t = 2$ it has to become 0, so it changes by $-2$.",
        done: ({ a, b, c }) => a === 0 && b === 2 && c === -2,
      },
      {
        ask: "Build a triangle: up to 4 at $t = 2$, and back to 0 at $t = 4$.",
        hint: "The slope goes from 2 to $-2$. That is a change of $-4$.",
        done: ({ a, b, c }) => a === 0 && b === 2 && c === -4,
      },
      {
        ask: "Jump to 4 at once. Then fall evenly to 0 at $t = 2$, and stay there.",
        hint: "The jump needs $4u(t)$. The slope is $-2$, and it ends at $t = 2$.",
        done: ({ a, b, c }) => a === 4 && b === -2 && c === 2,
      },
    ],
    show: ({ a, b, c }) => {
      const at = (t: number) => a + b * t + c * Math.max(0, t - 2);
      return {
        label: `A signal that starts at ${a}, is ${number(at(2))} at second 2 and ${number(at(4))} at second 4.`,
        draw: [
          axes(builtFrame),
          a
            ? pieces(
                builtFrame,
                [
                  [0, 0],
                  [0, a],
                ],
                { tone: "action" },
              )
            : [],
          graph({
            ...builtFrame,
            xName: undefined,
            xMarks: [],
            yMarks: [],
            curves: [{ f: at, tone: "action" }],
          }),
          text(370, 20, `v = ${a}u(t) ${signed(b)}r(t) ${signed(c)}r(t − 2)`),
        ],
        read: [
          ["At t = 2", number(at(2))],
          ["At t = 4", number(at(4))],
        ],
      };
    },
  },

  "system-properties": {
    knobs: [
      {
        id: "a",
        name: "How fast it dies out",
        from: -1,
        to: 2,
        step: 0.25,
        start: -0.25,
      },
      {
        id: "s",
        name: "Where it starts",
        unit: "s",
        from: -2,
        to: 2,
        step: 0.5,
        start: -1,
      },
    ],
    goals: [
      {
        ask: "This is $h(t)$ of a system. Make the system stable, but let it still answer before the kick.",
        hint: "The area under it has to be finite. So it must die out, while its start stays left of zero.",
        done: ({ a, s }) => a > 0 && s < 0,
      },
      {
        ask: "Now make it stable and causal.",
        hint: "Causal means that nothing comes before $t = 0$.",
        done: ({ a, s }) => a > 0 && s >= 0,
      },
      {
        ask: "Make it causal, but not stable. It may not grow, only stay.",
        hint: "With 0 it doesn’t die out at all, like the integrator.",
        done: ({ a, s }) => a === 0 && s >= 0,
      },
    ],
    show: ({ a, s }) => {
      const frame: Frame = {
        at: [50, 60, 570, 260],
        x: [-3, 6],
        y: [0, 3],
        xName: "t",
        xMarks: [-2, 2, 4],
      };
      const h = (t: number) => Math.exp(-a * (t - s));
      const causal = s >= 0;
      return {
        label: `An impulse response that starts at ${s} seconds and ${a > 0 ? "dies out" : a === 0 ? "stays" : "grows"}.`,
        draw: [
          axes(frame),
          pieces(
            frame,
            [
              [-3, 0],
              [s, 0],
              [s, 1],
            ],
            { tone: "action" },
          ),
          graph({
            ...frame,
            xName: undefined,
            xMarks: [],
            curves: [{ f: h, from: s, tone: "action" }],
          }),
          area(frame, (t) => Math.min(3, h(t)), [s, 6, 34], { tone: "soft" }),
          text(120, 30, "h(t)"),
        ],
        read: [
          ["Area", a > 0 ? number(1 / a) : "infinite"],
          ["Stable", a > 0 ? "yes" : "no"],
          ["Causal", causal ? "yes" : "no"],
        ],
      };
    },
  },

  "first-order-circuits": {
    knobs: [
      {
        id: "r",
        name: "Resistor",
        unit: "kΩ",
        from: 1,
        to: 20,
        step: 1,
        start: 5,
      },
      {
        id: "c",
        name: "Capacitor",
        unit: "µF",
        from: 0.5,
        to: 5,
        step: 0.5,
        start: 2,
      },
    ],
    goals: [
      {
        ask: "The switch closes at $t = 0$. Make $\\tau$ = 20 ms.",
        hint: "$\\tau = RC$. Kilo ohms times microfarads give milliseconds.",
        done: ({ r, c }) => near(r * c, 20),
      },
      {
        ask: "The capacitor has to be full (99%) after about 25 ms, with a resistor of at least 8 kΩ to limit the current.",
        hint: "Full means $5\\tau$. So $\\tau$ has to be 5 ms, or a little less.",
        done: ({ r, c }) => r >= 8 && r * c >= 4 && r * c <= 5,
      },
      {
        ask: "A slow start: after 30 ms there may be at most 3 V of the 10 V.",
        hint: "30% is reached after about a third of $\\tau$. So $\\tau$ has to be very long.",
        done: ({ r, c }) => 10 * (1 - Math.exp(-30 / (r * c))) <= 3,
      },
    ],
    show: ({ r, c }) => {
      const tau = r * c;
      const frame: Frame = {
        at: [70, 50, 540, 290],
        x: [0, 100],
        y: [0, 11],
        xName: "ms",
        xMarks: [20, 40, 60, 80],
        yMarks: [5, 10],
      };
      const v = (t: number) => 10 * (1 - Math.exp(-t / tau));
      const place = placeIn(frame);
      return {
        label: `The voltage of the capacitor rises to 10 volts with a time constant of ${number(tau)} milliseconds.`,
        draw: [
          graph({
            ...frame,
            curves: [
              { f: () => 10, dashed: true, tone: "soft" },
              { f: v, tone: "action" },
            ],
          }),
          tau <= 100
            ? [
                line(...place(tau, 0), ...place(tau, 6.32), { dashed: true }),
                text(place(tau, 6.32)[0] + 14, place(0, 5.4)[1], "τ", {
                  at: "start",
                }),
              ]
            : [],
        ],
        read: [
          ["τ", `${number(tau)} ms`],
          ["5τ", `${number(5 * tau)} ms`],
          ["After 30 ms", `${number(v(30))} V`],
        ],
      };
    },
  },

  "differential-equations": {
    knobs: [
      {
        id: "r",
        name: "Resistor",
        unit: "Ω",
        from: 0,
        to: 10,
        step: 0.5,
        start: 8,
      },
      {
        id: "c",
        name: "Capacitor",
        unit: "F",
        from: 0.25,
        to: 1,
        step: 0.75,
        start: 0.25,
      },
    ],
    goals: [
      {
        ask: "A series circuit with $L$ = 1 H. Make it critically damped.",
        hint: "$R/2L = 1/\\sqrt{LC}$, so $R = 2\\sqrt{L/C}$.",
        done: ({ r, c }) => near(r, 2 * Math.sqrt(1 / c)),
      },
      {
        ask: "Let it go too far, but by less than 20%.",
        hint: "Take a little less than the critical resistance. About half of it gives 16%.",
        done: ({ r, c }) => {
          const zeta = (r / 2) * Math.sqrt(c);
          const over = overshoot(zeta);
          return over > 0.02 && over < 0.2;
        },
      },
      {
        ask: "Make it swing forever.",
        hint: "Only the resistor takes energy away.",
        done: ({ r }) => r === 0,
      },
    ],
    show: ({ r, c }) => {
      const w = 1 / Math.sqrt(c);
      const zeta = r / 2 / w;
      const frame: Frame = {
        at: [60, 50, 560, 300],
        x: [0, 12],
        y: [0, 2.1],
        xName: "t",
        yMarks: [1],
      };
      return {
        label: `The voltage of the capacitor after a step. The circuit is ${named(zeta)}.`,
        draw: graph({
          ...frame,
          curves: [
            { f: () => 1, dashed: true, tone: "soft" },
            { f: stepOf(zeta, w), tone: "action" },
          ],
        }),
        read: [
          ["Critical R", `${number(2 * w)} Ω`],
          ["Goes too far by", `${Math.round(100 * overshoot(zeta))}%`],
          ["It is", named(zeta)],
        ],
      };
    },
  },

  convolution: {
    knobs: [
      {
        id: "t",
        name: "Slide h to t",
        unit: "s",
        from: -1,
        to: 6,
        step: 0.25,
        start: -0.5,
      },
      {
        id: "b",
        name: "Length of h",
        unit: "s",
        from: 1,
        to: 4,
        step: 1,
        start: 2,
      },
    ],
    goals: [
      {
        ask: "$x$ is 2 high and 3 long, and $h$ is 1 high. Slide $h$ until $y$ is 3 and still growing.",
        hint: "The overlap has to be 1.5 long, and $h$ is still moving in.",
        done: ({ t, b }) => near(t, 1.5) && b >= 2,
      },
      {
        ask: "Now find a moment when $y$ is 2 and getting smaller.",
        hint: "$h$ leaves on the right. Only 1 second of overlap is left.",
        done: ({ t, b }) => t > 3 && near(3 - (t - b), 1) && b > 1,
      },
      {
        ask: "Make $y$ a triangle, and stand on its top.",
        hint: "A triangle has no flat part. So $h$ has to be as long as $x$.",
        done: ({ t, b }) => b === 3 && t === 3,
      },
    ],
    show: ({ t, b }) => {
      const above: Frame = {
        at: [40, 45, 590, 130],
        x: [-4, 7.5],
        y: [0, 2.4],
        xName: "τ",
      };
      const below: Frame = {
        at: [40, 250, 590, 110],
        x: [-4, 7.5],
        y: [0, 6.6],
        xName: "t",
      };
      const y = (at: number) =>
        2 * Math.max(0, Math.min(3, at) - Math.max(0, at - b));
      const from = Math.max(0, t - b);
      const to = Math.min(3, t);
      const [x, high] = placeIn(below)(t, y(t));
      return {
        label: `The flipped h stands with its front at ${t} seconds. The common area is ${number(y(t))}.`,
        draw: [
          axes(above),
          pieces(above, [
            [0, 0],
            [0, 2],
            [3, 2],
            [3, 0],
          ]),
          text(440, 60, "x"),
          pieces(
            above,
            [
              [t - b, 0],
              [t - b, 1],
              [t, 1],
              [t, 0],
            ],
            { tone: "action" },
          ),
          to > from
            ? area(
                above,
                () => 1,
                [from, to, Math.max(2, Math.round((to - from) * 7))],
                { tone: "soft" },
              )
            : [],
          axes(below),
          graph({
            ...below,
            xName: undefined,
            curves: [{ f: y, to: t, tone: "action" }],
          }),
          dot(x, high),
          text(130, 270, "y(t)"),
        ],
        read: [
          ["Overlap", `${number(Math.max(0, to - from))} s`],
          ["y(t)", number(y(t))],
        ],
      };
    },
  },

  "fourier-series": {
    knobs: [
      { id: "n", name: "Waves", from: 1, to: 25, step: 1, start: 1 },
      {
        id: "fade",
        name: "Fade out",
        unit: "%",
        from: 0,
        to: 100,
        step: 10,
        start: 0,
      },
    ],
    goals: [
      {
        ask: "Add waves until the jump takes less than 3% of the period.",
        hint: "More waves make the jump steeper. Watch how little time it needs.",
        done: ({ n, fade }) => squareSum(n, fade).rise < 3,
      },
      {
        ask: "More waves don’t lower the peak beside the jump. Bring it below 2%, and keep at least 10 waves.",
        hint: "Let the last waves fade out, instead of cutting them off.",
        done: ({ n, fade }) => n >= 10 && squareSum(n, fade).peak < 2,
      },
    ],
    show: ({ n, fade }) => {
      const frame: Frame = {
        at: [40, 40, 590, 320],
        x: [-0.25, 0.75],
        y: [-1.4, 1.4],
        xName: "t",
      };
      const { sum, peak, rise } = squareSum(n, fade);
      return {
        label: `A square wave made of ${n} waves. The peak beside the jump is ${number(peak)} percent of the jump.`,
        draw: [
          axes(frame),
          pieces(
            frame,
            [
              [-0.25, -1],
              [0, -1],
              [0, 1],
              [0.5, 1],
              [0.5, -1],
              [0.75, -1],
            ],
            { dashed: true, tone: "soft" },
          ),
          graph({
            ...frame,
            xName: undefined,
            curves: [
              { f: sum, to: 0.25, tone: "action" },
              { f: sum, from: 0.25, tone: "action" },
            ],
          }),
        ],
        read: [
          ["Highest wave", `${2 * n - 1} × ω₀`],
          ["Peak", `${peak.toFixed(1)}% of the jump`],
          ["Jump takes", `${rise.toFixed(1)}% of T`],
        ],
      };
    },
  },

  "periodic-response": {
    knobs: [
      {
        id: "rc",
        name: "RC",
        unit: "ms",
        from: 10,
        to: 1500,
        step: 10,
        start: 100,
      },
    ],
    goals: [
      {
        ask: "A square wave with a period of 1 s goes through an RC low pass filter. Keep its corners: harmonic 3 has to keep at least 90% of its size.",
        hint: "Fast waves get through when $RC$ is short.",
        done: ({ rc }) => gainOf(3, rc) >= 0.9,
      },
      {
        ask: "Let harmonic 1 come out at half its size.",
        hint: "$1/\\sqrt{1 + (\\omega RC)^2} = 0.5$ needs $\\omega RC = 1.73$, with $\\omega = 2\\pi$.",
        done: ({ rc }) => near(gainOf(1, rc), 0.5, 0.02),
      },
      {
        ask: "Make a triangle of it, less than 20% as high as the input.",
        hint: "With a very long $RC$ the capacitor only collects the current. It integrates.",
        done: ({ rc }) => Math.tanh(250 / rc) < 0.2,
      },
    ],
    show: ({ rc }) => {
      const tau = rc / 1000;
      const edge = Math.tanh(0.25 / tau);
      const out = (t: number) => {
        const at = t % 1;
        return at < 0.5
          ? 1 - (1 + edge) * Math.exp(-at / tau)
          : -1 + (1 + edge) * Math.exp(-(at - 0.5) / tau);
      };
      const frame: Frame = {
        at: [40, 50, 590, 310],
        x: [0, 2.4],
        y: [-1.4, 1.4],
        xName: "s",
      };
      return {
        label: `A square wave and the output of the filter. The output reaches ${percent(edge)} of the input.`,
        draw: [
          graph({
            ...frame,
            curves: [
              {
                f: (t) => (t % 1 < 0.5 ? 1 : -1),
                dashed: true,
                tone: "soft",
              },
            ],
          }),
          graph({
            ...frame,
            xName: undefined,
            curves: [
              { f: out, to: 0.8, tone: "action" },
              { f: out, from: 0.8, to: 1.6, tone: "action" },
              { f: out, from: 1.6, tone: "action" },
            ],
          }),
        ],
        read: [
          ["Harmonic 1", percent(gainOf(1, rc))],
          ["Harmonic 3", percent(gainOf(3, rc))],
          ["Highest value", percent(edge)],
        ],
      };
    },
  },

  "fourier-transform": {
    knobs: [
      {
        id: "wide",
        name: "Length of the pulse",
        unit: "ms",
        from: 1,
        to: 10,
        step: 0.5,
        start: 8,
      },
      {
        id: "high",
        name: "Height of the pulse",
        unit: "V",
        from: 1,
        to: 10,
        step: 0.5,
        start: 2.5,
      },
    ],
    goals: [
      {
        ask: "Bring the first zero of the spectrum to 250 Hz.",
        hint: "The first zero is at $1/\\tau$ in hertz.",
        done: ({ wide }) => wide === 4,
      },
      {
        ask: "Now move it to 500 Hz, and make $F(0)$ = 20 V·ms.",
        hint: "$F(0)$ is the area of the pulse. A shorter pulse has to be higher.",
        done: ({ wide, high }) => wide === 2 && high === 10,
      },
    ],
    show: ({ wide, high }) => {
      const above: Frame = {
        at: [50, 40, 570, 120],
        x: [-10, 10],
        y: [0, 11],
        xName: "ms",
      };
      const below: Frame = {
        at: [50, 220, 570, 140],
        x: [-750, 750],
        y: [-8, 32],
        xName: "Hz",
      };
      const F = (f: number) => {
        const x = (Math.PI * f * wide) / 1000;
        return high * wide * (Math.abs(x) < 1e-9 ? 1 : Math.sin(x) / x);
      };
      const [zero, axis] = placeIn(below)(1000 / wide, 0);
      return {
        label: `A pulse of ${wide} milliseconds and ${high} volts. The first zero of its spectrum is at ${number(1000 / wide)} hertz.`,
        draw: [
          axes(above),
          pieces(
            above,
            [
              [-10, 0],
              [-wide / 2, 0],
              [-wide / 2, high],
              [wide / 2, high],
              [wide / 2, 0],
              [10, 0],
            ],
            { tone: "action" },
          ),
          graph({
            ...below,
            // Too high for the picture, it is made smaller to fit.
            y:
              high * wide > 30
                ? [-0.27 * high * wide, 1.07 * high * wide]
                : below.y,
            curves: [
              { f: F, to: 0, tone: "action" },
              { f: F, from: 0, tone: "action" },
            ],
          }),
          1000 / wide <= 750 ? dot(zero, axis) : [],
        ],
        read: [
          ["First zero", `${number(1000 / wide)} Hz`],
          ["F(0)", `${number(high * wide)} V·ms`],
        ],
      };
    },
  },

  "bode-stability": {
    knobs: [
      {
        id: "re",
        name: "Real part of the poles",
        unit: "1/s",
        from: -6,
        to: 1,
        step: 0.1,
        start: -1,
      },
      {
        id: "im",
        name: "Imaginary part",
        unit: "rad/s",
        from: 0,
        to: 6,
        step: 0.1,
        start: 5,
      },
    ],
    goals: [
      {
        ask: "Make the system swing forever, without growing.",
        hint: "Then nothing may die out. Where is the real part zero?",
        done: ({ re, im }) => re === 0 && im >= 1,
      },
      {
        ask: "Give it a swing of 4 rad/s, and let it settle within 2 s.",
        hint: "$t_s = 4/|\\sigma|$. The imaginary part is the frequency of the swing.",
        done: ({ re, im }) => near(im, 4, 0.05) && re <= -2,
      },
      {
        ask: "The first peak has to come before 1 s, with an overshoot of at most 5%.",
        hint: "$t_p = \\pi/\\omega_d$ asks for a big imaginary part. Then move the poles to the left until the overshoot is small.",
        done: ({ re, im }) =>
          im > Math.PI && Math.exp((Math.PI * re) / im) <= 0.05,
      },
    ],
    show: ({ re, im }) => {
      const plane: Frame = {
        at: [30, 60, 260, 300],
        x: [-6.5, 2],
        y: [-7.5, 7.5],
        xName: "σ",
        yName: "jω",
      };
      const time: Frame = {
        at: [370, 60, 270, 300],
        x: [0, 4],
        y: [-1, 3],
        xName: "s",
        yMarks: [1],
      };
      const y = (t: number) =>
        1 -
        Math.exp(re * t) *
          (Math.cos(im * t) - re * (im ? Math.sin(im * t) / im : t));
      const place = placeIn(plane);
      const size = Math.hypot(re, im);
      const state =
        re < 0 ? "stable" : re > 0 || !im ? "unstable" : "marginally stable";
      return {
        label: `Poles at ${number(re)}, plus and minus j ${number(im)}. The system is ${state}.`,
        draw: [
          axes(plane),
          pole(...place(re, im), { tone: "action" }),
          pole(...place(re, -im), { tone: "action" }),
          graph({
            ...time,
            curves: [
              { f: () => 1, dashed: true, tone: "soft" },
              { f: y, tone: "action" },
            ],
          }),
        ],
        read: [
          ["System", state],
          ["ζ", size ? number(Math.max(-1, -re / size)) : "0"],
          ["Settles after", re < 0 ? `${number(4 / -re)} s` : "never"],
          [
            "Overshoot",
            re > 0
              ? "without end"
              : im
                ? percent(Math.exp((Math.PI * re) / im))
                : "0%",
          ],
        ],
      };
    },
  },

  "modulation-multiplexing": {
    knobs: [
      {
        id: "am",
        name: "Message",
        unit: "V",
        from: 0,
        to: 12,
        step: 0.5,
        start: 2,
      },
      {
        id: "ac",
        name: "Carrier",
        unit: "V",
        from: 4,
        to: 10,
        step: 0.5,
        start: 6,
      },
    ],
    goals: [
      {
        ask: "Bring a third of the power into the sidebands, the most that is possible without distortion.",
        hint: "That is at $\\mu = 1$.",
        done: ({ am, ac }) => am === ac,
      },
      {
        ask: "Make $\\mu$ = 0.5, with sidebands of 2 V.",
        hint: "A sideband is $\\mu A_c/2$, which is also $A_m/2$.",
        done: ({ am, ac }) => am === 4 && ac === 8,
      },
      {
        ask: "Now go too far: let the two edges cross.",
        hint: "The edge is $A_c(1 + \\mu\\cos\\omega_mt)$. It gets negative when $\\mu$ is over 1.",
        done: ({ am, ac }) => am / ac >= 1.2,
      },
    ],
    show: ({ am, ac }) => {
      const mu = am / ac;
      const edge = (t: number) => ac + am * Math.cos((2 * Math.PI * t) / 5);
      const wave = (t: number) => edge(t) * Math.cos(2 * Math.PI * 1.4 * t);
      const frame: Frame = {
        at: [40, 30, 590, 360],
        x: [0, 10],
        y: [-22, 22],
        xName: "t",
      };
      return {
        label: `An AM wave with a modulation index of ${number(mu)}.`,
        draw: [
          graph({
            ...frame,
            curves: [
              { f: wave, to: 5, tone: "action" },
              { f: wave, from: 5, tone: "action" },
              { f: edge, dashed: true },
              { f: (t) => -edge(t), dashed: true },
            ],
          }),
        ],
        read: [
          ["μ", number(mu)],
          ["Each sideband", `${number(am / 2)} V`],
          ["Power in both", percent((mu * mu) / (2 + mu * mu))],
          ["Envelope", mu > 1 ? "distorted" : "clean"],
        ],
      };
    },
  },
};

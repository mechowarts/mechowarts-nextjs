import { points, score, stepAnswer } from "@/data/lessons/mte-2210/parts";
import { box, dot, graph, line, path, placeIn, text } from "../draw";
import type { Play, Values } from "../types";

/** How far the first swing goes over the end value, from 0 to 1. */
const over = (z: number) =>
  z >= 1 ? 0 : Math.exp((-Math.PI * z) / Math.sqrt(1 - z * z));
const percent = (part: number) => `${Math.round(part * 100)}%`;

/** The damping ratio of R and C in microfarad with a coil of 10 mH. */
const ratio = (r: number, c: number) => (r * Math.sqrt(c)) / 200;
const quick = (z: number) => z >= 0.98 && z <= 1.15;

/** The motor of the lesson at rest: 2 ohms, 0.1 V s, friction 0.001 N m s. */
const motor = ({ v, load }: Values) => {
  const speed = Math.max(0, (0.1 * v - 2 * load) / 0.012);
  return { speed, amps: (v - 0.1 * speed) / 2 };
};

/**
 * A day of the field. The pump makes the soil 10% wetter in an hour, and the
 * sun makes it 2% drier. Each place is [hour, percent], and the pump runs on
 * the way to every second one.
 */
const field = ({ wish, gap }: Values) => {
  const places: [number, number][] = [[0, wish]];
  let hour = 0;
  let wet = wish;
  let pump = false;
  let starts = 0;
  while (hour < 24) {
    const goal = pump ? wish + gap : wish - gap;
    const need = Math.abs(goal - wet) / (pump ? 10 : 2);
    const time = Math.min(need, 24 - hour);
    hour += time;
    wet = time < need ? wet + (pump ? 10 : -2) * time : goal;
    places.push([hour, wet]);
    if (time < need || hour >= 24) break;
    pump = !pump;
    if (pump) starts++;
  }
  return { places, starts };
};

/** The area that a pulse from 0 to 2 shares with h, which has slid up to `t`. */
const shared = (t: number, w: number) =>
  Math.max(0, Math.min(t, 2) - Math.max(t - w, 0));

const evens = [2, 4, 6, 8, 10, 12, 14, 16];
/** What Python gives for `evens[from:to:step]`. */
const slice = ({ from, to, step }: Values) =>
  evens.filter((_, i) => i >= from && i < to && (i - from) % step === 0);
const takes = (values: Values, wish: string) =>
  slice(values).join(" ") === wish;

/** By the id of the lesson. */
export const plays: Record<string, Play> = {
  "lab-mass-spring-damper": {
    knobs: [
      {
        id: "c",
        name: "Damping c",
        unit: "N s/m",
        from: 0,
        to: 30,
        step: 1,
        start: 2,
      },
      {
        id: "k",
        name: "Spring k",
        unit: "N/m",
        from: 20,
        to: 50,
        step: 5,
        start: 25,
      },
    ],
    goals: [
      {
        ask: "Bring the mass to its place quickly, but without overshoot.",
        hint: "Set the damping ratio to 1, or just above.",
        done: ({ c, k }) => quick(c / (2 * Math.sqrt(k))),
      },
      {
        ask: "Let it overshoot by 15% to 30%.",
        hint: "Take away about half of the damping.",
        done: ({ c, k }) => {
          const part = over(c / (2 * Math.sqrt(k)));
          return part >= 0.15 && part <= 0.3;
        },
      },
      {
        ask: "The mass may move only 20 mm. No overshoot, and still quick.",
        hint: "The end value is F/k. Set k first, and then find c again.",
        done: ({ c, k }) => k === 50 && quick(c / (2 * Math.sqrt(k))),
      },
    ],
    show: ({ c, k }) => {
      const w = Math.sqrt(k);
      const z = c / (2 * w);
      return {
        label: `The place of the mass after a push with 1 newton. It ends at ${(1000 / k).toFixed(0)} millimetres, with ${percent(over(z))} overshoot.`,
        draw: graph({
          at: [90, 50, 540, 310],
          x: [0, 3],
          y: [0, 112],
          xName: "s",
          yName: "x in mm",
          xMarks: [1, 2],
          yMarks: [20, 40, 80],
          curves: [
            { f: () => 1000 / k, dashed: true, tone: "soft" },
            { f: (t) => (1000 / k) * stepAnswer(w, z)(t), tone: "action" },
          ],
        }),
        read: [
          ["Damping ratio", z.toFixed(2)],
          ["Overshoot", percent(over(z))],
        ],
      };
    },
  },
  "lab-rlc": {
    knobs: [
      {
        id: "r",
        name: "Resistance R",
        unit: "Ω",
        from: 0,
        to: 400,
        step: 10,
        start: 40,
      },
      {
        id: "c",
        name: "Capacitor C",
        unit: "µF",
        from: 1,
        to: 4,
        step: 1,
        start: 1,
      },
    ],
    goals: [
      {
        ask: "Charge the 1 µF capacitor quickly, but without overshoot.",
        hint: "Bring the damping ratio to 1. The rule is 2 times the root of L/C.",
        done: ({ r, c }) => c === 1 && quick(ratio(r, c)),
      },
      {
        ask: "Let the first peak reach 1.3 V to 1.4 V.",
        hint: "Take away about two thirds of the resistance.",
        done: ({ r, c }) => {
          const part = over(ratio(r, c));
          return part >= 0.3 && part <= 0.4;
        },
      },
      {
        ask: "Take 4 µF, and stop the overshoot again.",
        hint: "Four times the capacitor needs only half of the resistance.",
        done: ({ r, c }) => c === 4 && quick(ratio(r, c)),
      },
    ],
    show: ({ r, c }) => {
      const z = ratio(r, c);
      // In radians per millisecond, for a coil of 10 mH.
      const w = 10 / Math.sqrt(c);
      return {
        label: `The voltage of the capacitor after 1 volt is switched on. Its peak is ${(1 + over(z)).toFixed(2)} volt.`,
        draw: graph({
          at: [80, 50, 540, 310],
          x: [0, 2],
          y: [0, 2.2],
          xName: "ms",
          yName: "v_{C} in V",
          xMarks: [0.5, 1, 1.5],
          yMarks: [1, 2],
          curves: [
            { f: () => 1, dashed: true, tone: "soft" },
            { f: stepAnswer(w, z), tone: "action" },
          ],
        }),
        read: [
          ["Damping ratio", z.toFixed(2)],
          ["Peak", `${(1 + over(z)).toFixed(2)} V`],
        ],
      };
    },
  },
  "lab-dc-motor-model": {
    knobs: [
      {
        id: "v",
        name: "Voltage",
        unit: "V",
        from: 0,
        to: 36,
        step: 2,
        start: 12,
      },
      {
        id: "load",
        name: "Load",
        unit: "N m",
        from: 0,
        to: 1,
        step: 0.1,
        start: 0,
      },
    ],
    goals: [
      {
        ask: "Run it at 180 to 220 rad/s without a load.",
        hint: "The speed follows the voltage. Double the one, and you double the other.",
        done: (values) =>
          values.load === 0 && Math.abs(motor(values).speed - 200) <= 20,
      },
      {
        ask: "Put on a load of 0.4 N m, and bring it back to 180 to 220 rad/s.",
        hint: "The load costs speed. Give more voltage for it.",
        done: (values) =>
          Math.abs(values.load - 0.4) < 0.01 &&
          Math.abs(motor(values).speed - 200) <= 20,
      },
      {
        ask: "Go to 12 V, and load it until it stands still. Look at the current.",
        hint: "Then there is no back EMF, and the current is V/R.",
        done: (values) => values.v === 12 && motor(values).speed < 1e-6,
      },
    ],
    show: (values) => {
      const { speed, amps } = motor(values);
      return {
        label: `The speed of the motor after the voltage is switched on. It ends at ${Math.round(speed)} radians per second.`,
        draw: graph({
          at: [90, 50, 530, 310],
          x: [0, 3],
          y: [0, 320],
          xName: "s",
          yName: "ω in rad/s",
          xMarks: [1, 2],
          yMarks: [100, 200, 300],
          curves: [
            { f: () => speed, dashed: true, tone: "soft" },
            { f: (t) => speed * (1 - Math.exp(-t / 0.5)), tone: "action" },
          ],
        }),
        read: [
          ["Speed", `${Math.round(speed)} rad/s`],
          ["Current", `${amps.toFixed(1)} A`],
        ],
      };
    },
  },
  "lab-simulink": {
    knobs: [
      {
        id: "wish",
        name: "Wish",
        unit: "%",
        from: 30,
        to: 60,
        step: 5,
        start: 35,
      },
      {
        id: "gap",
        name: "Relay limits ±",
        unit: "%",
        from: 2,
        to: 10,
        step: 1,
        start: 2,
      },
    ],
    goals: [
      {
        ask: "Keep the soil between 34% and 46% all day.",
        hint: "Put the wish in the middle of the two.",
        done: ({ wish, gap }) => wish - gap >= 34 && wish + gap <= 46,
      },
      {
        ask: "Do the same, but the pump may start only 4 times a day.",
        hint: "Move the two limits of the relay further apart.",
        done: (values) =>
          values.wish - values.gap >= 34 &&
          values.wish + values.gap <= 46 &&
          field(values).starts <= 4,
      },
      {
        ask: "This plant dies below 45%. Give it that with 3 starts a day or less.",
        hint: "Wide limits need a higher wish.",
        done: (values) =>
          values.wish - values.gap >= 45 && field(values).starts <= 3,
      },
    ],
    show: (values) => {
      const { places, starts } = field(values);
      const { wish, gap } = values;
      const sheet = {
        at: [90, 50, 530, 310] as [number, number, number, number],
        x: [0, 24] as [number, number],
        y: [15, 75] as [number, number],
      };
      const place = placeIn(sheet);
      const ways = (first: number) =>
        places
          .slice(1)
          .map((to, i) =>
            i % 2 === first
              ? `M${place(...places[i]).join(" ")}L${place(...to).join(" ")}`
              : "",
          )
          .join("");
      return {
        label: `The water in the soil over a day. It goes up and down between ${wish - gap} and ${wish + gap} percent, and the pump starts ${starts} times.`,
        draw: [
          graph({
            ...sheet,
            xName: "h",
            yName: "water in %",
            xMarks: [6, 12, 18],
            yMarks: [30, 40, 50, 60],
            curves: [
              { f: () => wish - gap, dashed: true, tone: "soft" },
              { f: () => wish + gap, dashed: true, tone: "soft" },
            ],
          }),
          path(ways(0) || "M0 0"),
          path(ways(1) || "M0 0", { tone: "action" }),
        ],
        read: [
          ["Water", `${wish - gap}% to ${wish + gap}%`],
          ["Pump starts", `${starts} a day`],
        ],
      };
    },
  },
  "lab-convolution": {
    knobs: [
      {
        id: "t",
        name: "Slide h to t",
        unit: "s",
        from: -0.5,
        to: 5.5,
        step: 0.25,
        start: 0.5,
      },
      {
        id: "w",
        name: "Width of h",
        unit: "s",
        from: 1,
        to: 3,
        step: 0.5,
        start: 1,
      },
    ],
    goals: [
      {
        ask: "Slide h until y is as big as it can get.",
        hint: "The whole h has to lie on x.",
        done: ({ t, w }) => t > 0 && shared(t, w) === Math.min(2, w),
      },
      {
        ask: "Slide h on until it has just left x. This is where y ends.",
        hint: "The left end of h has to stand at the right end of x.",
        done: ({ t, w }) => t === 2 + w,
      },
      {
        ask: "Make h 3 s wide, and find the biggest y again.",
        hint: "Now all of x has to lie inside h.",
        done: ({ t, w }) => w === 3 && shared(t, w) === 2,
      },
    ],
    show: ({ t, w }) => {
      const y = shared(t, w);
      const above = {
        at: [60, 40, 580, 120] as [number, number, number, number],
        x: [-3.5, 5.8] as [number, number],
        y: [0, 1.4] as [number, number],
      };
      const below = {
        at: [60, 240, 580, 120] as [number, number, number, number],
        x: [-3.5, 5.8] as [number, number],
        y: [0, 2.4] as [number, number],
      };
      const up = placeIn(above);
      const down = placeIn(below);
      const pulse = (from: number, to: number, high: number) => {
        const [x1, y1] = up(from, 0);
        const [x2, y2] = up(to, high);
        return `M${x1} ${y1}V${y2}H${x2}V${y1}Z`;
      };
      const [xx, xy] = up(1, 1.18);
      const [hx, hy] = up(t - w / 2, 0.3);
      return {
        label: `Above, the pulse x from 0 to 2 and the flipped pulse h from ${t - w} to ${t}. They share an area of ${y.toFixed(2)}. Below, the result y against t, with a dot at this place.`,
        draw: [
          graph({ ...above, xMarks: [2, 4] }),
          graph({
            ...below,
            xName: "t in s",
            yName: "y",
            xMarks: [2, 4],
            yMarks: [1, 2],
            curves: [{ f: (at) => shared(at, w), tone: "soft" }],
          }),
          y > 0
            ? path(pulse(Math.max(0, t - w), Math.min(2, t), 0.7), {
                fill: true,
                tone: "action",
              })
            : [],
          path(pulse(0, 2, 1)),
          path(pulse(t - w, t, 0.7), { tone: "action" }),
          text(xx, xy, "x"),
          y === 0 ? text(hx, hy, "h", { tone: "action" }) : [],
          dot(...down(t, y), { tone: "action" }),
        ],
        read: [
          ["Shared area y", y.toFixed(2)],
          ["y ends at", `${2 + w} s`],
        ],
      };
    },
  },
  "lab-stability": {
    knobs: [
      { id: "a", name: "Real part", from: -5, to: 1, step: 0.5, start: 0.5 },
      { id: "b", name: "Imaginary part", from: 0, to: 10, step: 1, start: 6 },
    ],
    goals: [
      {
        ask: "This system is unstable. Bring it to rest.",
        hint: "Move the poles to the left of the axis.",
        done: ({ a }) => a < 0,
      },
      {
        ask: "It should be at rest after 2 s, and it may not swing.",
        hint: "Without swinging, the imaginary part is 0. The time is about 4 over the distance to the axis.",
        done: ({ a, b }) => a <= -2 && b === 0,
      },
      {
        ask: "Let it swing for ever, with the same size.",
        hint: "The poles have to lie on the axis, but not at zero.",
        done: ({ a, b }) => a === 0 && b > 0,
      },
    ],
    show: ({ a, b }) => {
      const plane = {
        at: [30, 60, 260, 300] as [number, number, number, number],
        x: [-6, 2] as [number, number],
        y: [-12, 12] as [number, number],
      };
      const cross = (x: number, y: number) =>
        path(`M${x - 9} ${y - 9}l18 18m0 -18l-18 18`, { tone: "action" });
      const place = placeIn(plane);
      const kind = a < 0 ? "stable" : a > 0 ? "unstable" : "on the edge";
      return {
        label: `The poles are at ${a} plus and minus ${b} j. The answer to a kick is ${kind}.`,
        draw: [
          graph({ ...plane }),
          text(60, 40, "poles", { at: "start" }),
          cross(...place(a, b)),
          b > 0 ? cross(...place(a, -b)) : [],
          graph({
            at: [370, 60, 280, 300],
            x: [0, 4],
            y: [-3, 3],
            xName: "s",
            xMarks: [2],
            curves: [
              {
                // Ends where the swinging leaves the sheet.
                to: a > 0 ? Math.min(4, Math.log(3) / a) : 4,
                f: (t) => Math.exp(a * t) * Math.cos(b * t),
                tone: "action",
              },
            ],
          }),
          text(390, 40, "after a kick", { at: "start" }),
        ],
        read: [
          ["System", kind],
          ["At rest after", a < 0 ? `${(4 / -a).toFixed(1)} s` : "never"],
        ],
      };
    },
  },
  "lab-python": {
    knobs: [
      { id: "from", name: "Start", from: 0, to: 7, step: 1, start: 2 },
      { id: "to", name: "Stop", from: 1, to: 8, step: 1, start: 5 },
      { id: "step", name: "Step", from: 1, to: 3, step: 1, start: 1 },
    ],
    goals: [
      {
        ask: "Take the first three values: 2, 4, 6.",
        hint: "Start at 0. The value at the stop is not taken.",
        done: (values) => takes(values, "2 4 6"),
      },
      {
        ask: "Take the last two values: 14, 16.",
        hint: "The list has 8 values. So the last one has the number 7, and the stop is 8.",
        done: (values) => takes(values, "14 16"),
      },
      {
        ask: "Take every second value: 2, 6, 10, 14.",
        hint: "Go through the whole list, but with a bigger step.",
        done: (values) => takes(values, "2 6 10 14"),
      },
    ],
    show: (values) => {
      const { from, to, step } = values;
      const taken = slice(values);
      const x = (i: number) => 28 + i * 78;
      return {
        label: `A list with the values 2 to 16. The slice from ${from} to ${to} with step ${step} takes ${taken.join(", ") || "nothing"}.`,
        draw: [
          evens.map((value, i) => [
            text(x(i) + 39, 120, String(i), { small: true }),
            box(
              x(i) + (taken.includes(value) ? 5 : 0),
              taken.includes(value) ? 155 : 150,
              taken.includes(value) ? 68 : 78,
              taken.includes(value) ? 60 : 70,
              String(value),
              taken.includes(value) ? { tone: "action" } : { tone: "soft" },
            ),
          ]),
          line(x(from), 90, x(from), 240, { tone: "action" }),
          text(x(from), 268, "start", { tone: "action", small: true }),
          line(x(to), 90, x(to), 240, { dashed: true }),
          text(x(to), 66, "stop", { small: true }),
          text(340, 340, `a[${from}:${to}:${step}]`),
        ],
        read: [
          ["You write", `a[${from}:${to}:${step}]`],
          ["You get", `[${taken.join(", ")}]`],
        ],
      };
    },
  },
  "lab-python-data": {
    knobs: [
      { id: "a", name: "Start a", from: 0, to: 6, step: 0.5, start: 5 },
      { id: "b", name: "Slope b", from: 0, to: 3, step: 0.1, start: 0.5 },
    ],
    goals: [
      {
        ask: "Bring R² to 0.9 or more.",
        hint: "Make the line as steep as the points. Then move it up or down.",
        done: ({ a, b }) => score(a, b).r2 >= 0.9,
      },
      {
        ask: "Now get the typical error, the RMSE, below 0.5.",
        hint: "Look at the ends. The line should leave as many points above it as below.",
        done: ({ a, b }) => score(a, b).rmse < 0.5,
      },
      {
        ask: "The line has to start at zero. Get R² to 0.9 again.",
        hint: "With a = 0 the line has to be steeper.",
        done: ({ a, b }) => a === 0 && score(a, b).r2 >= 0.9,
      },
    ],
    show: ({ a, b }) => {
      const sheet = {
        at: [70, 40, 550, 320] as [number, number, number, number],
        x: [0, 9] as [number, number],
        y: [0, 16] as [number, number],
      };
      const place = placeIn(sheet);
      const { r2, rmse } = score(a, b);
      return {
        label: `Eight points and a line that starts at ${a} with a slope of ${b}. R squared is ${r2.toFixed(2)}.`,
        draw: [
          graph({
            ...sheet,
            xName: "x",
            yName: "y",
            xMarks: [2, 4, 6, 8],
            yMarks: [5, 10, 15],
            curves: [{ f: (x) => a + b * x, tone: "action" }],
          }),
          points.map(([x, y]) => {
            const [px, py] = place(x, y);
            const [, on] = place(x, Math.min(a + b * x, 16));
            return [
              line(px, py, px, on, { tone: "soft", dashed: true }),
              dot(px, py),
            ];
          }),
        ],
        read: [
          ["R²", r2.toFixed(2)],
          ["RMSE", rmse.toFixed(2)],
        ],
      };
    },
  },
};

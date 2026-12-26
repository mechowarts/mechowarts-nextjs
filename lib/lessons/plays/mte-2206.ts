import {
  arrow,
  box,
  circle,
  dot,
  graph,
  line,
  path,
  placeIn,
  text,
} from "../draw";
import type { Play } from "../types";

const show = (value: number, digits = 1) => value.toFixed(digits);

/** The Pt100 of the trainer, with the current that the slider sets. */
const rtd: Play = {
  knobs: [
    {
      id: "t",
      name: "Temperature",
      unit: "°C",
      from: 20,
      to: 75,
      step: 1,
      start: 40,
    },
    {
      id: "i",
      name: "Current",
      unit: "mA",
      from: 0.8,
      to: 1.2,
      step: 0.01,
      start: 0.9,
    },
  ],
  goals: [
    {
      ask: "It is 40 °C. Set the current so that the meter tells the true resistance.",
      hint: "The millivolts are equal to the ohms at one special current.",
      done: ({ t, i }) => t === 40 && Math.abs(i - 1) < 0.005,
    },
    {
      ask: "Keep that current, and heat the sensor until it has 120 Ω.",
      hint: "Turn $100 + 0.385t$ around: $t = 20 / 0.385$.",
      done: ({ t, i }) =>
        Math.abs(i - 1) < 0.005 && Math.abs(100 + 0.385 * t - 120) < 0.5,
    },
    {
      ask: "Make the mistake of the bench: the sensor is at 42 °C, but the meter shows 108 mV.",
      hint: "Heat it to 42 °C, then lower the current.",
      done: ({ t, i }) =>
        t === 42 && Math.abs((100 + 0.385 * t) * i - 108) < 0.7,
    },
  ],
  show: ({ t, i }) => {
    const axes = {
      at: [110, 40, 490, 290] as [number, number, number, number],
      x: [20, 80] as [number, number],
      y: [80, 160] as [number, number],
    };
    const place = placeIn(axes);
    const r = 100 + 0.385 * t;
    return {
      label:
        "The true line of the sensor, and the line that the meter shows with this current.",
      draw: [
        graph({
          ...axes,
          xName: "°C",
          yName: "mV",
          xMarks: [40, 60],
          yMarks: [100, 120],
          curves: [
            { f: (x) => 100 + 0.385 * x, dashed: true },
            { f: (x) => (100 + 0.385 * x) * i, tone: "action" },
          ],
        }),
        dot(...place(t, r)),
        dot(...place(t, r * i), { tone: "action" }),
      ],
      read: [
        ["Resistance", `${show(r)} Ω`],
        ["Meter", `${show(r * i)} mV`],
        ["Meter is off by", `${show(r * i - r)}`],
      ],
    };
  },
};

const speedAt = (volts: number) => 260 * volts - 100;

/** Counting the slots of a disc that pass in some seconds. */
const opto: Play = {
  knobs: [
    {
      id: "v",
      name: "Motor voltage",
      unit: "V",
      from: 2,
      to: 10,
      step: 0.5,
      start: 4,
    },
    {
      id: "time",
      name: "Counting time",
      unit: "s",
      from: 1,
      to: 60,
      step: 1,
      start: 1,
    },
    { id: "slots", name: "Slots", from: 1, to: 20, step: 1, start: 1 },
  ],
  goals: [
    {
      ask: "Run the motor at about 1500 rev/min.",
      hint: "The speed grows by 260 rev/min for each volt.",
      done: ({ v }) => Math.abs(speedAt(v) - 1500) <= 60,
    },
    {
      ask: "Go down to 2 V. Make one pulse worth 2 rev/min or less, with one slot.",
      hint: "Count for a longer time.",
      done: ({ v, time, slots }) => v === 2 && slots === 1 && 60 / time <= 2,
    },
    {
      ask: "Now count for one second only. Make one pulse worth 4 rev/min or less.",
      hint: "One turn has to give more pulses.",
      done: ({ time, slots }) => time === 1 && 60 / slots <= 4,
    },
  ],
  show: ({ v, time, slots }) => {
    const count = Math.floor((speedAt(v) / 60) * time * slots);
    const each = 60 / (time * slots);
    return {
      label: `A disc with ${slots} slots on the shaft of the motor.`,
      draw: [
        circle(340, 200, 170),
        circle(340, 200, 22),
        Array.from({ length: slots }, (_, i) => {
          const angle = (i / slots) * 2 * Math.PI - Math.PI / 2;
          const at = (r: number) =>
            `${(340 + r * Math.cos(angle)).toFixed(1)} ${(200 + r * Math.sin(angle)).toFixed(1)}`;
          return path(`M${at(115)}L${at(150)}`, { tone: "action" });
        }),
        box(322, 36, 36, 62),
        text(110, 60, "sensor"),
        arrow(162, 60, 316, 60),
      ],
      read: [
        ["Counter", String(count)],
        ["So the speed is", `${show(count * each, 0)} rev/min`],
        ["True speed", `${show(speedAt(v), 0)} rev/min`],
        ["One pulse is", `${show(each)} rev/min`],
      ],
    };
  },
};

/** What the summing amplifier can give before it stays flat. */
const LIMIT = 9.8;
const input = (id: string, start: number) => ({
  id,
  name: id.toUpperCase(),
  unit: "V",
  from: -5,
  to: 5,
  step: 0.5,
  start,
});

const summing: Play = {
  knobs: [input("a", 1), input("b", 1), input("c", 1)],
  goals: [
    {
      ask: "Get 6 V out, with A at -2 V.",
      hint: "B and C have to give 8 V together.",
      done: ({ a, b, c }) => a === -2 && a + b + c === 6,
    },
    {
      ask: "Make the output 0 V, with no input at 0 V.",
      hint: "Two inputs have to cancel the third.",
      done: ({ a, b, c }) => a * b * c !== 0 && a + b + c === 0,
    },
    {
      ask: "Drive the amplifier so far that the error is more than 20%.",
      hint: "The output stops at 9.8 V. Ask for more than 12 V.",
      done: ({ a, b, c }) => Math.abs(a + b + c) > 12.3,
    },
  ],
  show: ({ a, b, c }) => {
    const sum = a + b + c;
    const out = Math.max(-LIMIT, Math.min(LIMIT, sum));
    const axes = {
      at: [60, 30, 560, 340] as [number, number, number, number],
      x: [-16, 16] as [number, number],
      y: [-13, 13] as [number, number],
    };
    const place = placeIn(axes);
    return {
      label:
        "Output against the sum of the inputs. It is a straight line that stays flat at plus and minus 9.8 volts.",
      draw: [
        graph({
          ...axes,
          xName: "sum",
          yName: "output",
          yMarks: [LIMIT, -LIMIT],
          curves: [{ f: (x) => Math.max(-LIMIT, Math.min(LIMIT, x)) }],
        }),
        line(...place(sum, 0), ...place(sum, out), {
          tone: "action",
          dashed: true,
        }),
        circle(...place(sum, out), 10, [], { tone: "action" }),
      ],
      read: [
        ["Sum", `${show(sum)} V`],
        ["Output", `${show(out)} V`],
        [
          "Error",
          sum === 0
            ? "0%"
            : `${show((Math.abs(sum - out) / Math.abs(sum)) * 100)}%`,
        ],
      ],
    };
  },
};

/** 16 mA for each volt, as long as 12 V can push it through the load. */
const currentAt = (volts: number, load: number) =>
  Math.min(16 * volts, 12000 / load);

const converter: Play = {
  knobs: [
    {
      id: "v",
      name: "Input",
      unit: "V",
      from: 0,
      to: 1.5,
      step: 0.05,
      start: 0.5,
    },
    {
      id: "load",
      name: "Load",
      unit: "Ω",
      from: 50,
      to: 2000,
      step: 50,
      start: 300,
    },
  ],
  goals: [
    {
      ask: "Send 20 mA through a load of 100 Ω.",
      hint: "1 V at the input gives 16 mA.",
      done: ({ v, load }) => load === 100 && Math.abs(16 * v - 20) < 0.3,
    },
    {
      ask: "Set 16 mA. Find the biggest load that still gets all of it.",
      hint: "The supply has 12 V. Which load takes all of them at 16 mA?",
      done: ({ v, load }) => Math.abs(v - 1) < 0.01 && load === 750,
    },
    {
      ask: "Ask for 24 mA, but let the load get less than 10 mA.",
      hint: "Turn the input fully up, then make the load bigger.",
      done: ({ v, load }) => v >= 1.5 && currentAt(v, load) < 10,
    },
  ],
  show: ({ v, load }) => {
    const axes = {
      at: [90, 40, 500, 290] as [number, number, number, number],
      x: [0, 2050] as [number, number],
      y: [0, 28] as [number, number],
    };
    const place = placeIn(axes);
    const current = currentAt(v, load);
    return {
      label: "The current against the load, at the input you have set.",
      draw: [
        graph({
          ...axes,
          xName: "load in Ω",
          yName: "mA",
          xMarks: [500, 1000],
          yMarks: [8, 16, 24],
          curves: [
            { f: (r) => currentAt(v, r), from: 20 },
            { f: (r) => 12000 / r, from: 420, dashed: true, tone: "soft" },
          ],
        }),
        circle(...place(load, current), 10, [], { tone: "action" }),
      ],
      read: [
        ["Asked for", `${show(16 * v)} mA`],
        ["Flows", `${show(current)} mA`],
        ["Output voltage", `${show((current * load) / 1000)} V`],
      ],
    };
  },
};

const degrees = (id: string, name: string, start: number) => ({
  id,
  name,
  unit: "°C",
  from: 10,
  to: 35,
  step: 1,
  start,
});

/** The automatic mode of the room controller. */
const room: Play = {
  knobs: [
    degrees("t", "Temperature", 23),
    degrees("low", "Heater below", 20),
    degrees("high", "AC above", 26),
  ],
  goals: [
    {
      ask: "Leave the limits at 20 and 26. Make the AC start.",
      hint: "Only the temperature has to change.",
      done: ({ t, low, high }) => low === 20 && high === 26 && t > high,
    },
    {
      ask: "It is 23 °C. Make the heater start, but not the AC.",
      hint: "Which limit does the heater look at?",
      done: ({ t, low, high }) => t === 23 && t < low && t <= high,
    },
    {
      ask: "Set the limits so badly that heater and AC run together.",
      hint: "What if the heater’s limit lies above the limit of the AC?",
      done: ({ t, low, high }) => t < low && t > high,
    },
  ],
  show: ({ t, low, high }) => {
    const at = (degree: number) => 40 + (degree - 10) * 23;
    const heater = t < low;
    const ac = t > high;
    return {
      label: `Heater ${heater ? "on" : "off"}, AC ${ac ? "on" : "off"}.`,
      draw: [
        arrow(20, 300, 660, 300),
        text(650, 332, "°C", { small: true }),
        line(20, 260, at(low), 260, { tone: heater ? "action" : "soft" }),
        line(at(low), 245, at(low), 300, { dashed: true }),
        line(at(high), 225, 650, 225, { tone: ac ? "action" : "soft" }),
        line(at(high), 210, at(high), 300, { dashed: true }),
        path(`M${at(t) - 12} 332h24l-12 -26z`, { fill: true, tone: "action" }),
        text(at(t), 355, String(t)),
        box(120, 40, 170, 90, ["Heater", heater ? "ON" : "off"], {
          tone: heater ? "action" : "soft",
        }),
        box(390, 40, 170, 90, ["AC", ac ? "ON" : "off"], {
          tone: ac ? "action" : "soft",
        }),
      ],
      read: [
        ["Heater", heater ? "On" : "Off"],
        ["AC", ac ? "On" : "Off"],
      ],
    };
  },
};

/** A 5 Hz signal with a 30 Hz disturbance, and a Butterworth low pass. */
const passed = (f: number, cutoff: number, order: number) =>
  1 / Math.sqrt(1 + (f / cutoff) ** (2 * order));

const filter: Play = {
  knobs: [
    {
      id: "cutoff",
      name: "Cutoff",
      unit: "Hz",
      from: 2,
      to: 60,
      step: 1,
      start: 50,
    },
    { id: "order", name: "Order", from: 1, to: 4, step: 1, start: 2 },
  ],
  goals: [
    {
      ask: "The signal has 5 Hz, the disturbance 30 Hz. Keep 95% of the signal, and at most 20% of the disturbance.",
      hint: "The cutoff has to lie between the two.",
      done: ({ cutoff, order }) =>
        passed(5, cutoff, order) >= 0.95 && passed(30, cutoff, order) <= 0.2,
    },
    {
      ask: "Now with order 1: at most 20% of the disturbance. Look what it costs.",
      hint: "Go very low with the cutoff. The signal gets smaller too.",
      done: ({ cutoff, order }) =>
        order === 1 && passed(30, cutoff, order) <= 0.2,
    },
    {
      ask: "Keep 99% of the signal, and at most 2% of the disturbance.",
      hint: "Only the highest order falls fast enough.",
      done: ({ cutoff, order }) =>
        passed(5, cutoff, order) >= 0.99 && passed(30, cutoff, order) <= 0.02,
    },
  ],
  show: ({ cutoff, order }) => {
    const signal = passed(5, cutoff, order);
    const rest = passed(30, cutoff, order);
    const mixed = (a: number, b: number) => (t: number) =>
      a * Math.sin(10 * Math.PI * t) + 0.45 * b * Math.sin(60 * Math.PI * t);
    const graphs = { x: [0, 0.6], y: [-1.6, 1.6] } as const;
    return {
      label: "The wave before the filter on top, and behind it below.",
      draw: [
        text(340, 14, "before"),
        graph({
          at: [40, 40, 590, 140],
          x: [...graphs.x],
          y: [...graphs.y],
          curves: [{ f: mixed(1, 1), tone: "soft" }],
        }),
        text(340, 220, "behind"),
        graph({
          at: [40, 250, 590, 140],
          x: [...graphs.x],
          y: [...graphs.y],
          curves: [{ f: mixed(signal, rest), tone: "action" }],
        }),
      ],
      read: [
        ["Signal left", `${show(signal * 100)}%`],
        ["Disturbance left", `${show(rest * 100)}%`],
      ],
    };
  },
};

/** The frequency that samples of a wave seem to have. */
const seen = (f: number, rate: number) =>
  Math.abs(f - rate * Math.round(f / rate));

const sampling: Play = {
  knobs: [
    { id: "f", name: "Wave", unit: "Hz", from: 1, to: 10, step: 1, start: 4 },
    {
      id: "rate",
      name: "Sampling rate",
      unit: "Hz",
      from: 2,
      to: 40,
      step: 1,
      start: 20,
    },
  ],
  goals: [
    {
      ask: "The wave has 4 Hz. Find a sampling rate that makes it look like 1 Hz.",
      hint: "The samples show the difference between the wave and the rate.",
      done: ({ f, rate }) => f === 4 && seen(f, rate) === 1,
    },
    {
      ask: "Keep the 4 Hz. Make every sample zero.",
      hint: "Hit the wave only where it crosses the axis.",
      done: ({ f, rate }) => f === 4 && 8 % rate === 0,
    },
    {
      ask: "Take a wave of 3 Hz, with 10 samples or more in each period.",
      hint: "How many samples is that in one second?",
      done: ({ f, rate }) => f === 3 && rate >= 30,
    },
  ],
  show: ({ f, rate }) => {
    const axes = {
      at: [40, 40, 590, 330] as [number, number, number, number],
      x: [0, 1] as [number, number],
      y: [-1.2, 1.2] as [number, number],
    };
    const place = placeIn(axes);
    const wave = (t: number) => Math.sin(2 * Math.PI * f * t);
    const points = Array.from({ length: rate + 1 }, (_, i) =>
      place(i / rate, wave(i / rate)),
    );
    return {
      label: "A wave, its samples, and the lines that join them.",
      draw: [
        graph({ ...axes, curves: [{ f: wave, tone: "soft" }] }),
        path("M" + points.map((point) => point.join(" ")).join("L"), {
          tone: "action",
        }),
        points.map((point) => dot(...point)),
      ],
      read: [
        ["In each period", `${show(rate / f)} samples`],
        [
          "The samples show",
          (2 * f) % rate === 0 ? "a flat line" : `${seen(f, rate)} Hz`,
        ],
      ],
    };
  },
};

/** A sensor with 10 mV for each degree, an amplifier, and a comparator. */
const amplified = (t: number, gain: number) => Math.min(10, 0.01 * t * gain);

const chainOfThree: Play = {
  knobs: [
    {
      id: "t",
      name: "Temperature",
      unit: "°C",
      from: 20,
      to: 80,
      step: 1,
      start: 25,
    },
    { id: "gain", name: "Gain", from: 1, to: 30, step: 1, start: 4 },
    {
      id: "limit",
      name: "Limit",
      unit: "V",
      from: 0,
      to: 10,
      step: 0.5,
      start: 6,
    },
  ],
  goals: [
    {
      ask: "It is 30 °C. Bring the amplifier to 3 V.",
      hint: "The sensor gives 10 mV for each degree.",
      done: ({ t, gain }) =>
        t === 30 && Math.abs(amplified(t, gain) - 3) < 0.05,
    },
    {
      ask: "Keep a gain of 10. Set the limit so that the lamp goes on above 45 °C, and light it.",
      hint: "Which voltage does the amplifier give at 45 °C?",
      done: ({ t, gain, limit }) =>
        gain === 10 && Math.abs(limit - 4.5) < 0.05 && t > 45,
    },
    {
      ask: "Take 60 °C, and so much gain that the amplifier can’t follow any more.",
      hint: "It can’t give more than 10 V.",
      done: ({ t, gain }) => t === 60 && 0.01 * t * gain > 10,
    },
  ],
  show: ({ t, gain, limit }) => {
    const out = amplified(t, gain);
    const on = out > limit;
    const y = (volts: number) => 350 - 27 * volts;
    return {
      label: `The amplifier gives ${show(out)} volts. The lamp is ${on ? "on" : "off"}.`,
      draw: [
        box(20, 160, 120, 90, "sensor"),
        text(80, 285, `${10 * t} mV`, { tone: "action" }),
        arrow(140, 205, 196, 205),
        text(168, 170, `×${gain}`),
        path(`M200 80h70v270h-70z`),
        path(`M200 ${y(out)}h70V350h-70z`, { fill: true, tone: "action" }),
        text(235, 385, "amplifier"),
        line(190, y(limit), 330, y(limit), { dashed: true }),
        text(342, y(limit), "limit", { at: "start" }),
        circle(560, 200, 50, on ? "ON" : "off", {
          tone: on ? "action" : "soft",
        }),
        text(560, 285, "lamp"),
      ],
      read: [
        ["Sensor", `${10 * t} mV`],
        [
          "Amplifier",
          0.01 * t * gain > 10 ? "10 V, at its end" : `${show(out)} V`,
        ],
        ["Lamp", on ? "On" : "Off"],
      ],
    };
  },
};

/** By the id of the lesson. */
export const plays: Record<string, Play> = {
  "lab-trainer": chainOfThree,
  "lab-rtd": rtd,
  "lab-opto-speed": opto,
  "lab-summing-amplifier": summing,
  "lab-voltage-to-current": converter,
  "lab-labview": room,
  "lab-labview-signals": filter,
  "lab-sampling-filters": sampling,
};

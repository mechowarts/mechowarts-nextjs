import {
  arrow,
  box,
  circle,
  graph,
  line,
  path,
  placeIn,
  resistor,
  text,
} from "../draw";
import type { Play } from "../types";

const show = (value: number, digits = 1) => value.toFixed(digits);

/**
 * The preset of 5 HP, 240 V and 1750 rpm, in steady state. Friction takes
 * 0.5 N·m, and a little more with the speed.
 */
const motorAt = (load: number, volts: number) => {
  const k = 1.011;
  const ra = 2.581;
  const b = 0.00295;
  const current = (load + 0.52 + (b * volts) / k) / (k + (b * ra) / k);
  return { current, rpm: ((volts - ra * current) / k) * 9.549 };
};

const dcMotor: Play = {
  knobs: [
    {
      id: "load",
      name: "Load torque",
      unit: "N·m",
      from: 0,
      to: 40,
      step: 1,
      start: 5,
    },
    {
      id: "volts",
      name: "Armature voltage",
      unit: "V",
      from: 120,
      to: 240,
      step: 5,
      start: 240,
    },
  ],
  goals: [
    {
      ask: "Keep 240 V. Load the motor until it takes 30 A.",
      hint: "One ampere makes about 1 N·m here.",
      done: ({ load, volts }) =>
        volts === 240 && Math.abs(motorAt(load, volts).current - 30) < 0.6,
    },
    {
      ask: "With 20 N·m on the shaft, make it run at 1200 rpm.",
      hint: "The load is given, so only the voltage is left.",
      done: ({ load, volts }) =>
        load === 20 && Math.abs(motorAt(load, volts).rpm - 1200) < 25,
    },
    {
      ask: "Go down to 120 V. Bring the current to 10 A.",
      hint: "Does the voltage change the current? Or is it the load?",
      done: ({ load, volts }) =>
        volts === 120 && Math.abs(motorAt(load, volts).current - 10) < 0.6,
    },
  ],
  show: ({ load, volts }) => {
    const axes = {
      at: [110, 40, 500, 290] as [number, number, number, number],
      x: [0, 42] as [number, number],
      y: [0, 2500] as [number, number],
    };
    const { current, rpm } = motorAt(load, volts);
    return {
      label: "Speed against torque, at 240 volts and at the voltage you set.",
      draw: [
        graph({
          ...axes,
          xName: "T in N·m",
          yName: "rpm",
          xMarks: [10, 20],
          yMarks: [1000, 2000],
          curves: [
            { f: (t) => motorAt(t, 240).rpm, dashed: true, tone: "soft" },
            { f: (t) => motorAt(t, volts).rpm },
          ],
        }),
        circle(...placeIn(axes)(load, rpm), 10, [], { tone: "action" }),
      ],
      read: [
        ["Speed", `${show(rpm, 0)} rpm`],
        ["Armature current", `${show(current)} A`],
      ],
    };
  },
};

/** Two small motors on one shaft. A coupling that slips loses speed. */
const ledAt = (supply: number, slip: number, r: number) => {
  const open = 0.7 * Math.max(0, supply - 1) * (1 - slip / 100);
  return { open, current: Math.max(0, ((open - 2) / (r + 10)) * 1000) };
};

const dcGenerator: Play = {
  knobs: [
    {
      id: "supply",
      name: "Supply of the motor",
      unit: "V",
      from: 0,
      to: 12,
      step: 0.5,
      start: 2,
    },
    {
      id: "slip",
      name: "Coupling slips",
      unit: "%",
      from: 0,
      to: 60,
      step: 5,
      start: 0,
    },
    {
      id: "r",
      name: "Resistor",
      unit: "Ω",
      from: 50,
      to: 500,
      step: 10,
      start: 150,
    },
  ],
  goals: [
    {
      ask: "Leave coupling and resistor. Let 10 mA or more flow through the LED.",
      hint: "More supply, more speed, more voltage.",
      done: ({ supply, slip, r }) =>
        slip === 0 && r === 150 && ledAt(supply, slip, r).current >= 10,
    },
    {
      ask: "Give the motor 6 V. Loosen the coupling until the LED is dark.",
      hint: "The LED needs 2 V.",
      done: ({ supply, slip, r }) =>
        supply === 6 && ledAt(supply, slip, r).current === 0,
    },
    {
      ask: "Full supply, tight coupling: 12 V and 0%. Keep the LED below 20 mA, but above 15 mA.",
      hint: "Only the resistor is left. How many volts are on it?",
      done: ({ supply, slip, r }) => {
        const { current } = ledAt(supply, slip, r);
        return supply === 12 && slip === 0 && current > 15 && current < 20;
      },
    },
  ],
  show: ({ supply, slip, r }) => {
    const { open, current } = ledAt(supply, slip, r);
    const on = current > 0.5;
    const high = Math.min(open / 8, 1) * 260;
    return {
      label: `The generator makes ${show(open)} volts. The LED is ${on ? "on" : "dark"}.`,
      draw: [
        box(90, 90, 70, 260),
        path(`M90 ${350 - high}h70v${high}h-70z`, {
          fill: true,
          tone: "action",
        }),
        line(75, 285, 175, 285, { dashed: true }),
        text(188, 285, "2 V", { at: "start" }),
        text(125, 55, "generator"),
        resistor(160, 130, 140, "R"),
        path("M300 130V180M300 214V330H160"),
        path("M280 180h40l-20 34zM280 214h40", {
          tone: on ? "action" : "soft",
          fill: on,
        }),
        on
          ? [
              arrow(334, 185, 334 + 3 * Math.min(current, 25) + 12, 155, {
                tone: "action",
              }),
              arrow(334, 215, 334 + 3 * Math.min(current, 25) + 12, 215, {
                tone: "action",
              }),
            ]
          : [],
        text(
          540,
          200,
          current > 20 ? "too much!" : on ? "LED on" : "LED dark",
          { tone: current > 20 ? "action" : "ink" },
        ),
      ],
      read: [
        ["Generator", `${show(open)} V`],
        ["Current", `${show(current)} mA`],
      ],
    };
  },
};

/**
 * Line current of a synchronous motor for a load and an EMF, all in parts of
 * the rated values, with a reactance of 1. Without a value it is out of step.
 */
const lineCurrent = (load: number, emf: number) =>
  emf < load
    ? undefined
    : Math.sqrt(1 + emf * emf - 2 * Math.sqrt(emf * emf - load * load));

const synchronous: Play = {
  knobs: [
    {
      id: "field",
      name: "Field current",
      unit: "%",
      from: 40,
      to: 200,
      step: 2,
      start: 80,
    },
    {
      id: "load",
      name: "Load",
      unit: "%",
      from: 0,
      to: 100,
      step: 10,
      start: 50,
    },
  ],
  goals: [
    {
      ask: "Half load. Find the field with the smallest line current.",
      hint: "Go to the lowest point of the V.",
      done: ({ field, load }) => load === 50 && Math.abs(field - 112) <= 3,
    },
    {
      ask: "Keep the half load. Let the current lead, with a power factor of 0.8 or less.",
      hint: "More field than at the lowest point.",
      done: ({ field, load }) =>
        load === 50 &&
        field > 112 &&
        0.5 / (lineCurrent(0.5, field / 100) ?? 1) <= 0.8,
    },
    {
      ask: "Full load. Weaken the field until the motor falls out of step.",
      hint: "The strongest torque is proportional to the field.",
      done: ({ field, load }) => load === 100 && field < 100,
    },
  ],
  show: ({ field, load }) => {
    const axes = {
      at: [90, 40, 520, 290] as [number, number, number, number],
      x: [0.35, 2.05] as [number, number],
      y: [0, 1.5] as [number, number],
    };
    const emf = field / 100;
    const power = load / 100;
    const current = lineCurrent(power, emf);
    const leads = Math.sqrt(Math.max(0, emf * emf - power * power)) > 1;
    const factor = current ? power / current : 0;
    const side = factor > 0.995 ? "" : leads ? " leading" : " lagging";
    return {
      label:
        current === undefined
          ? "The motor has fallen out of step."
          : "The V curve at this load, with the point you have set.",
      draw: [
        graph({
          ...axes,
          xName: "field current",
          yName: "I_a",
          curves: [
            { f: (e) => lineCurrent(power, e) ?? NaN },
            {
              f: (e) => lineCurrent(0, e) ?? NaN,
              dashed: true,
              tone: "soft",
            },
          ],
        }),
        current === undefined
          ? text(350, 60, "out of step!", { tone: "action" })
          : circle(...placeIn(axes)(emf, current), 10, [], { tone: "action" }),
      ],
      read:
        current === undefined
          ? [["Motor", "out of step"]]
          : [
              ["Line current", `${show(current * 100, 0)}%`],
              ["Power factor", `${show(factor, 2)}${side}`],
            ],
    };
  },
};

const seconds = (id: string, name: string, start: number) => ({
  id,
  name,
  unit: "s",
  from: 1,
  to: 15,
  step: 1,
  start,
});

/** The ramps of the drive. Its times are for the way from 0 to 50 Hz. */
const drive: Play = {
  knobs: [
    {
      id: "f",
      name: "Frequency",
      unit: "Hz",
      from: 5,
      to: 60,
      step: 1,
      start: 50,
    },
    seconds("up", "P100", 5),
    seconds("down", "P101", 10),
  ],
  goals: [
    {
      ask: "The motor has 4 poles. Bring its synchronous speed to 900 rpm.",
      hint: "$n_s = 120f/P$",
      done: ({ f }) => f === 30,
    },
    {
      ask: "Let it go from 0 to 25 Hz in 5 s.",
      hint: "25 Hz is only half of the way to 50 Hz.",
      done: ({ f, up }) => f === 25 && up === 10,
    },
    {
      ask: "Run at 40 Hz, and let the stop take 12 s.",
      hint: "$t = P101 \\times f/50$",
      done: ({ f, down }) => f === 40 && down === 15,
    },
  ],
  show: ({ f, up, down }) => {
    const rise = (up * f) / 50;
    const fall = (down * f) / 50;
    const axes = {
      at: [80, 40, 540, 290] as [number, number, number, number],
      x: [0, 40] as [number, number],
      y: [0, 66] as [number, number],
    };
    const place = placeIn(axes);
    const at = (t: number, hertz: number) => place(t, hertz).join(" ");
    return {
      label: "Frequency against time: up, four seconds of running, and down.",
      draw: [
        graph({
          ...axes,
          xName: "s",
          yName: "Hz",
          xMarks: [10, 20, 30],
          yMarks: [25, 50],
        }),
        path(
          `M${at(0, 0)}L${at(rise, f)}L${at(rise + 4, f)}L${at(rise + 4 + fall, 0)}`,
          { tone: "action" },
        ),
      ],
      read: [
        ["Synchronous speed, 4 poles", `${30 * f} rpm`],
        ["Start takes", `${show(rise)} s`],
        ["Stop takes", `${show(fall)} s`],
      ],
    };
  },
};

const modes = ["", "Wave", "Full step", "Half step"];
/** Pulses for one turn. */
const turnOf = (mode: number) => (mode === 3 ? 400 : 200);

const stepper: Play = {
  knobs: [
    {
      id: "mode",
      name: "Mode (wave, full, half)",
      from: 1,
      to: 3,
      step: 1,
      start: 2,
    },
    { id: "pulses", name: "Pulses", from: 0, to: 400, step: 5, start: 10 },
    {
      id: "f",
      name: "Pulses per second",
      unit: "Hz",
      from: 20,
      to: 500,
      step: 20,
      start: 100,
    },
  ],
  goals: [
    {
      ask: "Full step mode: turn the shaft by 90°.",
      hint: "One step is 1.8°.",
      done: ({ mode, pulses }) => mode === 2 && pulses === 50,
    },
    {
      ask: "Turn it by 90° in half step mode.",
      hint: "The steps are half as big now.",
      done: ({ mode, pulses }) => mode === 3 && pulses === 100,
    },
    {
      ask: "Stay in half step mode, and reach 60 rpm.",
      hint: "60 rpm is one turn in each second.",
      done: ({ mode, f }) => mode === 3 && f === 400,
    },
  ],
  show: ({ mode, pulses, f }) => {
    const turn = turnOf(mode);
    const angle = ((pulses / turn) * 360) % 360;
    const at = (degrees: number, r: number): [number, number] => [
      210 + r * Math.sin((degrees * Math.PI) / 180),
      210 - r * Math.cos((degrees * Math.PI) / 180),
    ];
    return {
      label: `${modes[mode]}: the shaft stands at ${show(angle)} degrees.`,
      draw: [
        circle(210, 210, 170),
        [0, 90, 180, 270].map((mark) =>
          line(...at(mark, 155), ...at(mark, 170)),
        ),
        arrow(210, 210, ...at(angle, 140), { tone: "action" }),
        text(540, 130, modes[mode]),
        text(540, 210, `${show(360 / turn)}°`, { tone: "action" }),
        text(540, 245, "each pulse", { small: true }),
      ],
      read: [
        ["Turned", `${show((pulses / turn) * 360)}°`],
        ["Speed", `${show((60 * f) / turn)} rpm`],
      ],
    };
  },
};

/**
 * The preset motor as a position servo: it takes 56 ms to follow its voltage,
 * and turns with 0.99 rad/s for each volt. D brakes with the speed.
 */
const positionAt = (kp: number, kd: number) => {
  const step = 0.002;
  const places = [0];
  let speed = 0;
  let place = 0;
  let peak = 0;
  let late = 0;
  for (let i = 1; i <= 1000; i++) {
    const volts = kp * (1 - place) - kd * speed;
    speed += (step * (0.989 * volts - speed)) / 0.0559;
    place += step * speed;
    places.push(place);
    peak = Math.max(peak, place);
    if (Math.abs(place - 1) > 0.02) late = i * step;
  }
  return { places, over: Math.max(0, peak - 1) * 100, late };
};

const position: Play = {
  knobs: [
    { id: "kp", name: "P", from: 1, to: 60, step: 1, start: 50 },
    { id: "kd", name: "D", from: 0, to: 2, step: 0.1, start: 0 },
  ],
  goals: [
    {
      ask: "Leave D at 0. Bring the overshoot below 5%.",
      hint: "The push is too strong when it arrives.",
      done: ({ kp, kd }) => kd === 0 && kp >= 5 && positionAt(kp, kd).over < 5,
    },
    {
      ask: "Go back to P = 50. Bring the overshoot below 5% with D.",
      hint: "D is the brake.",
      done: ({ kp, kd }) => kp === 50 && positionAt(kp, kd).over < 5,
    },
    {
      ask: "Now make it too careful: no overshoot, but more than 1 s to settle.",
      hint: "Little push, or a lot of brake.",
      done: ({ kp, kd }) => {
        const { over, late } = positionAt(kp, kd);
        return over < 0.5 && late > 1;
      },
    },
  ],
  show: ({ kp, kd }) => {
    const { places, over, late } = positionAt(kp, kd);
    const axes = {
      at: [90, 40, 520, 290] as [number, number, number, number],
      x: [0, 1.5] as [number, number],
      y: [0, 1.65] as [number, number],
    };
    const place = placeIn(axes);
    return {
      label: "The position against time, after the goal has jumped.",
      draw: [
        graph({
          ...axes,
          xName: "s",
          xMarks: [0.5, 1],
          yMarks: [[1, "goal"]],
          curves: [{ f: () => 1, dashed: true, tone: "soft" }],
        }),
        path(
          "M" +
            places
              .slice(0, 751)
              .filter((_, i) => i % 5 === 0)
              .map((one, i) =>
                place(i * 0.01, one)
                  .map((value) => Math.round(value * 10) / 10)
                  .join(" "),
              )
              .join("L"),
          { tone: "action" },
        ),
      ],
      read: [
        ["Overshoot", `${show(over)}%`],
        ["Settled after", late >= 2 ? "more than 2 s" : `${show(late, 2)} s`],
      ],
    };
  },
};

/** By the id of the lesson. */
export const plays: Record<string, Play> = {
  "lab-dc-motor": dcMotor,
  "lab-dc-generator": dcGenerator,
  "lab-synchronous": synchronous,
  "lab-induction-vfd": drive,
  "lab-stepper": stepper,
  "lab-position-control": position,
};

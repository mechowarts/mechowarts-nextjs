import {
  arc,
  around,
  brushless,
  follow,
  inStep,
  lamp,
  magnetized,
  phasor,
  pull,
  secondCoil,
  stepAngle,
  stepper,
  winding,
} from "@/data/lessons/eee-2287/parts";
import { arrow, dot, graph, line, path, placeIn, text } from "../draw";
import type { Play } from "../types";

/** The flux density that 230 V at 50 Hz needs in 20 square centimetres. */
const density = (turns: number) => 230 / (4.44 * 50 * turns * 0.002);
const second = (n1: number, n2: number) => (230 * n2) / n1;

/**
 * A 10 kVA, 1000 V transformer: 150 W in the iron, 300 W in the copper at full
 * load, and 3 and 4 ohms in line. Its angle is positive when current leads.
 */
const efficiency = (load: number, angle: number) => {
  const out = load * 10000 * Math.cos((angle * Math.PI) / 180);
  return (100 * out) / (out + 150 + 300 * load * load);
};
const regulation = (load: number, angle: number) => {
  const phi = (angle * Math.PI) / 180;
  return load * (3 * Math.cos(phi) - 4 * Math.sin(phi));
};

/** Where a shunt generator stops when it starts from residual magnetism. */
const builtUp = (ohms: number, speed: number) => {
  let volts = 0;
  for (let i = 0; i < 400; i++)
    volts = (speed / 1000) * magnetized(volts / ohms);
  return volts;
};

/**
 * A motor with a base speed of 1000 rpm. Voltage, flux and torque are shares
 * of the rated ones, and 5% of the voltage is lost at the rated current.
 */
const speedOf = (volts: number, flux: number, torque: number) =>
  (1000 * (volts - (0.05 * torque) / flux)) / (0.95 * flux);

/** The slip where a motor carries half of its highest rated torque. */
const slipAtLoad = (ratio: number, volts: number) => {
  const share = 0.5 / (volts * volts);
  // Above its highest torque the motor stops.
  return share > 1 ? 1 : (ratio * (1 - Math.sqrt(1 - share * share))) / share;
};

/**
 * The voltage across the lamps, as a share of the highest one: the grid has
 * 400 V, and the new machine is some degrees away from it.
 */
const acrossLamps = (volts: number, degrees: number) => {
  const phi = (degrees * Math.PI) / 180;
  return Math.hypot(400 - volts * Math.cos(phi), volts * Math.sin(phi)) / 1000;
};

/** By the id of the lesson. */
export const plays: Record<string, Play> = {
  "electromagnetic-principle": {
    knobs: [
      {
        id: "n1",
        name: "Turns on the 230 V side",
        from: 160,
        to: 800,
        step: 10,
        start: 200,
      },
      {
        id: "n2",
        name: "Turns on the other side",
        from: 10,
        to: 200,
        step: 5,
        start: 100,
      },
    ],
    goals: [
      {
        ask: "A lamp needs 22 to 26 V. Set the turns.",
        hint: "230 V to 24 V is about ten to one. The turns need the same ratio.",
        done: ({ n1, n2 }) => second(n1, n2) >= 22 && second(n1, n2) <= 26,
      },
      {
        ask: "The iron saturates above 1.3 T. Keep the 22 to 26 V, but stay below 1.3 T, with at most 460 turns on the first side.",
        hint: "Only the first coil sets the flux: $\\Phi_m = V_1/(4.44fN_1)$. More turns need less flux. Then set the ratio again.",
        done: ({ n1, n2 }) =>
          second(n1, n2) >= 22 &&
          second(n1, n2) <= 26 &&
          density(n1) < 1.3 &&
          n1 <= 460,
      },
    ],
    show: ({ n1, n2 }) => {
      const b = density(n1);
      const high = (tesla: number) => 360 - tesla * 90;
      return {
        label: `A transformer with ${n1} and ${n2} turns. It gives ${second(n1, n2).toFixed(0)} volts, and its iron needs ${b.toFixed(2)} tesla.`,
        draw: [
          path("M90 60H390V360H90zM160 130H320V290H160z"),
          winding(90, 160, 135, 285, Math.max(2, Math.round(n1 / 50))),
          winding(320, 390, 135, 285, Math.max(1, Math.round(n2 / 50))),
          text(125, 32, `N_1 = ${n1}`),
          text(355, 32, `N_2 = ${n2}`),
          text(240, 210, "Φ", { tone: "action" }),
          line(520, high(3.4), 520, 360),
          line(500, 360, 610, 360),
          path(`M530 360V${high(b)}H590V360z`, {
            tone: b < 1.3 ? "action" : "ink",
            fill: true,
          }),
          line(510, high(1.3), 615, high(1.3), { dashed: true }),
          text(618, high(1.3), "1.3 T", { at: "start", small: true }),
          text(560, 392, "flux density"),
        ],
        read: [
          ["Second coil", `${second(n1, n2).toFixed(1)} V`],
          ["Flux density", `${b.toFixed(2)} T`],
        ],
      };
    },
  },
  "transformer-circuit": {
    knobs: [
      {
        id: "load",
        name: "Load",
        unit: "%",
        from: 10,
        to: 130,
        step: 5,
        start: 120,
      },
      {
        id: "angle",
        name: "The current leads by",
        unit: "°",
        from: -60,
        to: 60,
        step: 3,
        start: -36,
      },
    ],
    goals: [
      {
        ask: "The iron loss is 150 W, the copper loss 300 W at full load. Reach an efficiency of 95.9%.",
        hint: "Both losses have to be equal, so $x^2 \\times 300 = 150$. And the angle has to be near zero, so that all the current carries power.",
        done: ({ load, angle }) => efficiency(load / 100, angle) >= 95.9,
      },
      {
        ask: "Now load it with at least 90%, and find a load for which the voltage does not fall at all.",
        hint: "Regulation is $R\\cos\\varphi - X\\sin\\varphi$ for a leading current. With 3 Ω and 4 Ω it is zero when $\\tan\\varphi = 3/4$.",
        done: ({ load, angle }) =>
          load >= 90 && Math.abs(regulation(load / 100, angle)) <= 0.3,
      },
    ],
    show: ({ load, angle }) => {
      const x = load / 100;
      const eta = efficiency(x, angle);
      const drop = regulation(x, angle);
      const plot = {
        at: [90, 60, 330, 280] as [number, number, number, number],
        x: [0, 1.3] as [number, number],
        y: [90, 100] as [number, number],
        xName: "load",
        yName: "efficiency",
        yMarks: [90, 95] as number[],
        curves: [{ f: (one: number) => efficiency(one, angle), from: 0.02 }],
      };
      const [px, py] = placeIn(plot)(x, eta);
      // One percent of the voltage is this high.
      const top = 150 + drop * 18;
      return {
        label: `At ${load} percent load the efficiency is ${eta.toFixed(1)} percent and the voltage changes by ${drop.toFixed(1)} percent.`,
        draw: [
          graph(plot),
          eta >= 90
            ? [
                dot(px, py, { tone: "action" }),
                line(px, py, px, 340, { tone: "action", dashed: true }),
              ]
            : [],
          path(`M530 340V${top}H600V340z`, { tone: "action", fill: true }),
          line(505, 150, 625, 150, { dashed: true }),
          line(505, 340, 625, 340),
          text(565, 24, "voltage"),
          text(565, 376, `${(100 - drop).toFixed(1)}%`),
        ],
        read: [
          ["Efficiency", `${eta.toFixed(1)}%`],
          ["Regulation", `${drop.toFixed(1)}%`],
        ],
      };
    },
  },
  "generator-voltage": {
    knobs: [
      {
        id: "ohms",
        name: "Field resistance",
        unit: "Ω",
        from: 100,
        to: 400,
        step: 10,
        start: 320,
      },
      {
        id: "speed",
        name: "Speed",
        unit: "rpm",
        from: 400,
        to: 1400,
        step: 50,
        start: 1000,
      },
    ],
    goals: [
      {
        ask: "This generator does not build up. Keep the speed at 1000 rpm, and get at least 200 V.",
        hint: "The line is too steep to meet the curve high up. Less field resistance makes it flatter.",
        done: ({ ohms, speed }) =>
          speed === 1000 && builtUp(ohms, speed) >= 200,
      },
      {
        ask: "Now the field resistance can't go below 230 Ω. Get at least 200 V.",
        hint: "The EMF goes with the speed. A faster machine lifts the whole curve, and the critical resistance with it.",
        done: ({ ohms, speed }) => ohms >= 230 && builtUp(ohms, speed) >= 200,
      },
    ],
    show: ({ ohms, speed }) => {
      const volts = builtUp(ohms, speed);
      const plot = {
        at: [80, 50, 540, 300] as [number, number, number, number],
        x: [0, 2.2] as [number, number],
        y: [0, 350] as [number, number],
        xName: "field current",
        yName: "voltage",
        yMarks: [[200, "200"]] as [number, string][],
        curves: [
          { f: (i: number) => (speed / 1000) * magnetized(i) },
          { f: (i: number) => i * ohms, to: Math.min(2.2, 345 / ohms) },
        ],
      };
      const [x, y] = placeIn(plot)(volts / ohms, volts);
      return {
        label: `With ${ohms} ohms at ${speed} rpm the generator stops at ${volts.toFixed(0)} volts.`,
        draw: [
          graph(plot),
          line(x, y, x, 350, { tone: "action", dashed: true }),
          line(80, y, x, y, { tone: "action", dashed: true }),
          dot(x, y, { tone: "action" }),
        ],
        read: [
          ["Voltage", `${volts.toFixed(0)} V`],
          ["Critical resistance", `${((240 * speed) / 1000).toFixed(0)} Ω`],
        ],
      };
    },
  },
  "dc-speed-braking": {
    knobs: [
      {
        id: "volts",
        name: "Armature voltage",
        unit: "%",
        from: 20,
        to: 100,
        step: 2,
        start: 100,
      },
      {
        id: "flux",
        name: "Flux",
        unit: "%",
        from: 50,
        to: 100,
        step: 1,
        start: 100,
      },
    ],
    goals: [
      {
        ask: "The load needs 60% of the rated torque. Run it at 500 rpm, and keep the current below 65%.",
        hint: "Below the base speed, keep the full flux and lower the voltage.",
        done: ({ volts, flux }) =>
          Math.abs(speedOf(volts / 100, flux / 100, 0.6) - 500) <= 25 &&
          60 / (flux / 100) < 65,
      },
      {
        ask: "Now run the same load at 1500 rpm.",
        hint: "The voltage can't go above 100%. So take it there, and make the flux weaker. Watch what the current does.",
        done: ({ volts, flux }) =>
          Math.abs(speedOf(volts / 100, flux / 100, 0.6) - 1500) <= 30,
      },
    ],
    show: ({ volts, flux }) => {
      const v = volts / 100;
      const phi = flux / 100;
      const speed = speedOf(v, phi, 0.6);
      const plot = {
        at: [100, 50, 510, 300] as [number, number, number, number],
        x: [0, 1.2] as [number, number],
        y: [0, 2200] as [number, number],
        xName: "torque",
        yName: "speed",
        yMarks: [500, 1000, 1500, 2000] as number[],
        curves: [
          { f: (t: number) => speedOf(v, phi, t), tone: "action" as const },
          { f: (t: number) => speedOf(1, 1, t), dashed: true },
        ],
      };
      const [x, y] = placeIn(plot)(0.6, Math.max(0, speed));
      return {
        label: `The motor turns at ${speed.toFixed(0)} rpm and takes ${(60 / phi).toFixed(0)} percent of its current.`,
        draw: [
          graph(plot),
          line(x, 60, x, 350, { dashed: true }),
          dot(x, y, { tone: "action" }),
          text(x, 382, "load"),
        ],
        read: [
          ["Speed", `${speed.toFixed(0)} rpm`],
          ["Current", `${(60 / phi).toFixed(0)}%`],
        ],
      };
    },
  },
  "bldc-motor": {
    knobs: [
      {
        id: "magnet",
        name: "The magnet points to",
        unit: "°",
        from: 0,
        to: 350,
        step: 10,
        start: 30,
      },
      { id: "step", name: "Step", from: 1, to: 6, step: 1, start: 1 },
    ],
    goals: [
      {
        ask: "The magnet points to 30°. Find the step that turns it against the clock with the most torque.",
        hint: "The field has to be 90° ahead of the magnet, so it should point to 120°.",
        done: ({ magnet, step }) => magnet === 30 && step === 2,
      },
      {
        ask: "The magnet has come to 200°. Which step now?",
        hint: "Turn the magnet to 200° first. Then look for the field that is closest to 290°.",
        done: ({ magnet, step }) => magnet === 200 && step === 5,
      },
      {
        ask: "Stay at 200°, and turn the motor back with the most torque.",
        hint: "Now the field has to be 90° behind, near 110°.",
        done: ({ magnet, step }) => magnet === 200 && step === 2,
      },
    ],
    show: ({ magnet, step }) => {
      const field = stepAngle(step);
      const torque = Math.sin(((field - magnet) * Math.PI) / 180);
      return {
        label: `The magnet points to ${magnet} degrees and the field to ${field}. The torque is ${(100 * torque).toFixed(0)} percent.`,
        draw: [
          brushless(250, 215, magnet),
          arrow(250, 215, ...around(250, 215, 172, field)),
          text(500, 60, "arrow: field", { at: "start" }),
          line(590, 110, 590, 330),
          line(560, 220, 620, 220),
          path(`M570 220V${220 - 100 * torque}H610V220z`, {
            tone: "action",
            fill: true,
          }),
          text(590, 362, "torque"),
        ],
        read: [
          [
            "Current",
            ["A to B", "A to C", "B to C", "B to A", "C to A", "C to B"][
              step - 1
            ],
          ],
          ["Torque", `${(100 * torque).toFixed(0)}%`],
        ],
      };
    },
  },
  "induction-torque": {
    knobs: [
      {
        id: "ohms",
        name: "Rotor resistance",
        unit: "Ω",
        from: 0.05,
        to: 1.5,
        step: 0.05,
        start: 0.5,
      },
      {
        id: "volts",
        name: "Voltage",
        unit: "%",
        from: 60,
        to: 100,
        step: 1,
        start: 100,
      },
    ],
    goals: [
      {
        ask: "The rotor has a reactance of 1 Ω. At full voltage, give it the highest starting torque.",
        hint: "The top has to sit at $s = 1$. There $R_2 = sX_2$.",
        done: ({ ohms, volts }) => volts === 100 && Math.abs(ohms - 1) < 0.051,
      },
      {
        ask: "Now it runs with its load, the dashed line. Bring the slip below 5%, at full voltage.",
        hint: "A small rotor resistance makes the working part of the curve steep. That is why the rheostat is taken out after the start.",
        done: ({ ohms, volts }) => volts === 100 && slipAtLoad(ohms, 1) < 0.05,
      },
      {
        ask: "The voltage of the line falls. Find the lowest one, to 1%, at which the motor still carries this load.",
        hint: "The load is half of the highest torque, and the torque goes with $V^2$. So $V^2 = 0.5$.",
        done: ({ volts }) => volts === 71,
      },
    ],
    show: ({ ohms, volts }) => {
      const v = volts / 100;
      const slip = slipAtLoad(ohms, v);
      const plot = {
        at: [80, 50, 540, 300] as [number, number, number, number],
        x: [0, 1] as [number, number],
        y: [0, 1.15] as [number, number],
        curves: [
          {
            f: (x: number) => v * v * pull(1 - x, ohms),
            tone: "action" as const,
          },
          { f: () => 0.5, dashed: true },
        ],
      };
      const [x, y] = placeIn(plot)(1 - slip, 0.5);
      return {
        label: `Torque curve for ${ohms} ohms and ${volts} percent voltage. The motor ${slip < 1 ? `runs with a slip of ${(100 * slip).toFixed(1)} percent` : "stands still"}.`,
        draw: [
          graph(plot),
          slip < 1 ? dot(x, y, { tone: "action" }) : [],
          text(110, 20, "torque", { at: "start" }),
          text(80, 382, "s = 1"),
          text(612, 382, "s = 0"),
          text(350, 382, "speed"),
        ],
        read: [
          ["Starting torque", `${(100 * v * v * pull(1, ohms)).toFixed(0)}%`],
          [
            "Slip with load",
            slip < 1 ? `${(100 * slip).toFixed(1)}%` : "it stops",
          ],
        ],
      };
    },
  },
  "single-phase-induction": {
    knobs: [
      {
        id: "micro",
        name: "Capacitor",
        unit: "µF",
        from: 80,
        to: 700,
        step: 10,
        start: 80,
      },
    ],
    goals: [
      {
        ask: "The main coil has 6 + j5 Ω, the second coil 10 + j4 Ω. Put their currents at a right angle, to 1°.",
        hint: "$X_C = 4 + 10 \\times 6/5 = 16$ Ω at 50 Hz.",
        done: ({ micro }) => Math.abs(secondCoil(micro).angle - 90) < 1,
      },
      {
        ask: "Now find the highest starting torque. Is it still at 90°?",
        hint: "Go on to a bigger capacitor. The angle gets smaller, but the current gets bigger.",
        done: ({ micro }) => secondCoil(micro).torque > 0.9995,
      },
    ],
    show: ({ micro }) => {
      const { lag, lead, angle, amps, torque } = secondCoil(micro);
      return {
        label: `With ${micro} microfarads, the two currents are ${angle.toFixed(0)} degrees apart and the starting torque is ${(100 * torque).toFixed(0)} percent of the highest one.`,
        draw: [
          phasor(130, 220, 400, 0, "V"),
          phasor(130, 220, 235, -lag, "I_m"),
          phasor(130, 220, 9 * amps, lead, "I_a", { tone: "action", turn: 9 }),
          arc(130, 220, 36, -lag, lead, { tone: "action" }),
          line(620, 390, 620, 270),
          line(620, 390, 620, 390 - 120 * torque, { tone: "action" }),
          text(620, 244, "T", { tone: "action" }),
        ],
        read: [
          ["Angle", `${angle.toFixed(0)}°`],
          ["Second current", `${amps.toFixed(1)} A`],
          ["Starting torque", `${(100 * torque).toFixed(0)}%`],
        ],
      };
    },
  },
  alternator: {
    knobs: [
      {
        id: "rpm",
        name: "Speed",
        unit: "rpm",
        from: 700,
        to: 800,
        step: 5,
        start: 720,
      },
      {
        id: "field",
        name: "Field current",
        unit: "A",
        from: 1,
        to: 3,
        step: 0.1,
        start: 1.4,
      },
      {
        id: "phase",
        name: "Phase against the grid",
        unit: "°",
        from: -180,
        to: 180,
        step: 10,
        start: 120,
      },
    ],
    goals: [
      {
        ask: "The grid has 50 Hz, and your machine has 8 poles. Turn it so that the lamps stop flickering.",
        hint: "$N = 120f/P$.",
        done: ({ rpm }) => rpm === 750,
      },
      {
        ask: "The grid has 400 V. Make all lamps dark, at the right speed. Then you may close the switch.",
        hint: "Two things are left: the length of your arrow, and its direction.",
        done: ({ rpm, field, phase }) =>
          rpm === 750 && Math.abs(field - 2) < 0.01 && phase === 0,
      },
    ],
    show: ({ rpm, field, phase }) => {
      const hertz = (8 * rpm) / 120;
      const volts = 200 * field;
      const share = acrossLamps(volts, phase);
      const flicker = Math.abs(hertz - 50);
      const [x, y] = around(190, 210, 0.28 * volts, 90 + phase);
      const [gx, gy] = around(190, 210, 112, 90);
      return {
        label: `The machine gives ${volts.toFixed(0)} volts at ${hertz.toFixed(1)} hertz, ${phase} degrees from the grid. The lamps ${share < 0.01 ? "are dark" : "glow"}.`,
        draw: [
          arrow(190, 210, gx, gy),
          arrow(190, 210, x, y, { tone: "action" }),
          line(gx, gy, x, y, { dashed: true }),
          text(40, 50, "grid", { at: "start" }),
          text(40, 380, "machine", { at: "start", tone: "action" }),
          [70, 210, 350].map((at) => lamp(540, at, 28, {}, share)),
        ],
        read: [
          ["Frequency", `${hertz.toFixed(1)} Hz`],
          ["Voltage", `${volts.toFixed(0)} V`],
          [
            "Lamps",
            flicker > 0.01
              ? `flicker ${flicker.toFixed(1)} times a second`
              : share < 0.01
                ? "dark"
                : "steady light",
          ],
        ],
      };
    },
  },
  "synchronous-excitation": {
    knobs: [
      {
        id: "back",
        name: "Back voltage E (field current)",
        unit: "V",
        from: 100,
        to: 400,
        step: 2,
        start: 150,
      },
      {
        id: "load",
        name: "Load",
        unit: "kW",
        from: 2,
        to: 14,
        step: 1,
        start: 6,
      },
    ],
    goals: [
      {
        ask: "The motor has 230 V per phase. At a load of 6 kW, find the field for the smallest current.",
        hint: "This is the lowest point of the V curve. The power factor is one there.",
        done: ({ back, load }) => load === 6 && inStep(back, 6).factor > 0.9995,
      },
      {
        ask: "The factory needs help. Give it 6 kW at a power factor of 0.80, leading.",
        hint: "More field. The arrow of $I$ goes above $V$.",
        done: ({ back, load }) =>
          load === 6 &&
          inStep(back, 6).ahead > 0 &&
          Math.abs(inStep(back, 6).factor - 0.8) < 0.005,
      },
      {
        ask: "Turn the field down to 150 V. How many whole kW can the motor carry now, before it falls out of step?",
        hint: "$P_{max} = 3 \\times 230 \\times 150/10$, in watts.",
        done: ({ back, load }) => back === 150 && load === 10,
      },
    ],
    show: ({ back, load }) => {
      const { share, angle, active, ahead, amps, factor } = inStep(back, load);
      const out = share > 1;
      const [x, y] = [100, 140];
      const [ex, ey] = around(x, y, 1.12 * back, -angle);
      const lies = Math.abs(ahead) < 0.35 ? "" : ahead > 0 ? " lead" : " lag";
      return {
        label: out
          ? `With ${back} volts the motor can't carry ${load} kilowatts. It falls out of step.`
          : `E is ${back} volts and ${angle.toFixed(0)} degrees behind V. The motor takes ${amps.toFixed(1)} amperes at a power factor of ${factor.toFixed(2)}${lies}.`,
        draw: out
          ? [
              arrow(x, y, x + 258, y),
              text(x + 252, y - 30, "V"),
              text(340, 260, "out of step", { tone: "action" }),
            ]
          : [
              arrow(x, y, x + 258, y),
              text(x + 252, y - 30, "V"),
              arrow(x, y, ex, ey, { tone: "action" }),
              text(ex + 28, ey + 8, "E", { tone: "action" }),
              line(ex, ey, x + 258, y, { dashed: true }),
              arrow(x, y, x + 6 * active, y - 6 * ahead),
              text(
                x + 6 * active + 6,
                y - 6 * ahead + (ahead > 0 ? -26 : 26),
                "I",
              ),
            ],
        read: out
          ? [["Load angle", "more than 90°"]]
          : [
              ["Current", `${amps.toFixed(1)} A`],
              ["Power factor", `${factor.toFixed(2)}${lies}`],
              ["Load angle", `${angle.toFixed(0)}°`],
            ],
      };
    },
  },
  "stepper-motor": {
    knobs: [
      {
        id: "pulses",
        name: "Pulses",
        from: 0,
        to: 20,
        step: 1,
        start: 0,
      },
      {
        id: "parts",
        name: "Parts of a full step",
        from: 1,
        to: 5,
        step: 1,
        start: 1,
      },
    ],
    goals: [
      {
        ask: "Use full steps. Turn the shaft to 120°.",
        hint: "Six poles and four teeth: one full step is 30°.",
        done: ({ pulses, parts }) => parts === 1 && pulses === 4,
      },
      {
        ask: "Now stop at 45°, with the coarsest steps that can do it.",
        hint: "45° is one and a half full steps. So use half steps.",
        done: ({ pulses, parts }) => parts === 2 && pulses === 3,
      },
      {
        ask: "And now exactly at 72°.",
        hint: "Find a part of 30° that fits into 72° without a rest.",
        done: ({ pulses, parts }) => pulses * 30 === 72 * parts,
      },
    ],
    show: ({ pulses, parts }) => {
      const step = 30 / parts;
      const angle = pulses * step;
      // Between two poles, the current goes over from one coil to the next.
      const place = (pulses % (3 * parts)) / parts;
      const share = (coil: number) => {
        const away = Math.abs(place - coil);
        return Math.max(0, 1 - Math.min(away, 3 - away));
      };
      const on = ["A", "B", "C"].filter((_, i) => share(i) > 0.001);
      return {
        label: `After ${pulses} pulses of ${step} degrees the shaft is at ${angle} degrees. Current flows in ${on.join(" and ")}.`,
        draw: [
          stepper(230, 210, angle, on.join("")),
          text(560, 170, `${on.join(" and ")} on`, { tone: "action" }),
          text(560, 230, `${angle}°`),
        ],
        read: [
          ["One pulse", `${step}°`],
          ["Shaft", `${angle}°`],
        ],
      };
    },
  },
  "servo-motion-control": {
    knobs: [
      {
        id: "gain",
        name: "Position gain",
        from: 10,
        to: 200,
        step: 5,
        start: 20,
      },
      {
        id: "hold",
        name: "Speed feedback",
        from: 2,
        to: 30,
        step: 1,
        start: 3,
      },
    ],
    goals: [
      {
        ask: "The arm has to go to 90°, but it swings. Keep the gain at 20, and bring the overshoot below 2%.",
        hint: "The speed feedback works like a brake.",
        done: ({ gain, hold }) => gain === 20 && follow(gain, hold).over < 2,
      },
      {
        ask: "Now it is calm, but slow. Let it settle in less than 0.35 s, with an overshoot below 2%.",
        hint: "More gain makes it fast. Each time, give it a bit more speed feedback too.",
        done: ({ gain, hold }) => {
          const { late, over } = follow(gain, hold);
          return late < 0.35 && over < 2;
        },
      },
    ],
    show: ({ gain, hold }) => {
      const { at, late, over } = follow(gain, hold);
      const settled = late < 1.49;
      return {
        label: `The arm goes over its target by ${over.toFixed(0)} percent and ${settled ? `is calm after ${late.toFixed(2)} seconds` : "is not calm after 1.5 seconds"}.`,
        draw: [
          graph({
            at: [80, 40, 540, 310],
            x: [0, 1.5],
            y: [0, 180],
            curves: [
              { f: () => 90, dashed: true },
              { f: at, tone: "action" },
            ],
          }),
          text(110, 20, "angle", { at: "start" }),
          text(570, 384, "1.5 s"),
          text(44, 195, "90°"),
        ],
        read: [
          ["Overshoot", `${over.toFixed(0)}%`],
          ["Calm after", settled ? `${late.toFixed(2)} s` : "over 1.5 s"],
        ],
      };
    },
  },
};

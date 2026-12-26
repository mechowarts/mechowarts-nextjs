import {
  arrow,
  circle,
  dot,
  line,
  path,
  resistor,
  text,
  type Draw,
  type Look,
} from "@/lib/lessons/draw";

/** Drawings that several lessons of EEE 2287 share. */

const round = (value: number) => Math.round(value * 10) / 10;

/** A number for a formula, without zeros that say nothing. */
export const tidy = (value: number, places = 1) =>
  Number(value.toFixed(places));

/** A place around (x, y). Zero degrees is to the right, ninety is up. */
export const around = (
  x: number,
  y: number,
  r: number,
  degrees: number,
): [number, number] => [
  round(x + r * Math.cos((degrees * Math.PI) / 180)),
  round(y - r * Math.sin((degrees * Math.PI) / 180)),
];

/** A part of a circle. It runs against the clock when `to` is bigger. */
export const arc = (
  x: number,
  y: number,
  r: number,
  from: number,
  to: number,
  look: Look & { moves?: boolean; tip?: boolean } = {},
): Draw => {
  const { tip, ...rest } = look;
  const [x1, y1] = around(x, y, r, from);
  const [x2, y2] = around(x, y, r, to);
  const large = Math.abs(to - from) > 180 ? 1 : 0;
  const sweep = to > from ? 0 : 1;
  // The wings lie along the circle just before its end.
  const along = to > from ? to + 90 : to - 90;
  const wing = (turn: number) => {
    const [a, b] = around(x2, y2, 15, along + 180 + turn);
    return `M${a} ${b}L${x2} ${y2}`;
  };
  return path(
    `M${x1} ${y1}A${r} ${r} 0 ${large} ${sweep} ${x2} ${y2}` +
      (tip ? wing(30) + wing(-30) : ""),
    rest,
  );
};

/** An arrow from (x, y) with a name just past its tip. */
export const phasor = (
  x: number,
  y: number,
  length: number,
  degrees: number,
  name = "",
  look: Look & { away?: number; turn?: number } = {},
): Draw => {
  const { away = 28, turn = 0, ...rest } = look;
  const [x2, y2] = around(x, y, length, degrees);
  const [tx, ty] = around(x, y, length + away, degrees + turn);
  return [arrow(x, y, x2, y2, rest), name ? text(tx, ty, name, rest) : []];
};

/**
 * A coil around a limb of iron that stands between `left` and `right`. With
 * `flat` the limb lies down, and x and y change places.
 */
export const winding = (
  left: number,
  right: number,
  top: number,
  bottom: number,
  turns: number,
  { flat, ...look }: Look & { flat?: boolean } = {},
): Draw => {
  const step = (bottom - top) / turns;
  const at = (a: number, b: number) =>
    flat ? `${round(b)} ${round(a)}` : `${round(a)} ${round(b)}`;
  let d = "";
  for (let i = 0; i < turns; i++) {
    const y = top + step * (i + 0.5);
    d +=
      `M${at(left - 10, y)}C${at(left - 16, y - 9)} ${at(left - 6, y - 9)} ${at(left, y - 6)}` +
      `L${at(right, y + 6)}C${at(right + 6, y + 9)} ${at(right + 16, y + 9)} ${at(right + 10, y)}`;
  }
  return path(d, look);
};

/**
 * A transformer: an iron core with a coil on each side. Its parts are core,
 * first, second, load and flux, which flows while it is pointed at.
 */
export const transformer = ({ open = false } = {}): Draw => [
  path("M190 50H490V370H190zM260 120H420V300H260z", { part: "core" }),
  winding(190, 260, 140, 280, 6, { part: "first" }),
  path("M180 152L166 140H60V180M180 268L166 280H60V240", { part: "first" }),
  circle(60, 210, 30, "V_1", { part: "first" }),
  text(150, 210, "N_1", { part: "first" }),
  winding(420, 490, 160, 260, 3, { part: "second" }),
  path("M500 177L514 140H620M500 243L514 280H620", { part: "second" }),
  text(545, 210, "N_2", { part: "second" }),
  open
    ? [dot(620, 140, { part: "second" }), dot(620, 280, { part: "second" })]
    : resistor(620, 140, 140, "", { down: true, part: "load second" }),
  text(340, 160, "Φ", { part: "flux", tone: "action" }),
  path("M225 335V85H455V335H225", { part: "flux", only: true, moves: true }),
];

/** The end of a wire: its current comes out of the sheet, or goes in. */
export const wire = (
  x: number,
  y: number,
  out: boolean,
  look: Look = {},
  r = 15,
): Draw => [
  circle(x, y, r, [], look),
  out
    ? dot(x, y, look)
    : path(
        `M${x - r * 0.55} ${y - r * 0.55}l${r * 1.1} ${r * 1.1}m0 ${-r * 1.1}l${-r * 1.1} ${r * 1.1}`,
        look,
      ),
];

/** A meter in a wire, from left to right or, with `down`, downwards. */
export const meter = (x: number, y: number, name: string, look: Look = {}) =>
  circle(x, y, 26, name, look);

/** A bar magnet that has turned by some degrees. N is at that angle. */
export const magnet = (
  x: number,
  y: number,
  length: number,
  width: number,
  degrees: number,
  look: Look = {},
): Draw => {
  const half = length / 2;
  const corner = (along: number, across: number) => {
    const [a, b] = around(x, y, along, degrees);
    const [c, d] = around(0, 0, across, degrees + 90);
    return `${round(a + c)} ${round(b + d)}`;
  };
  const w = width / 2;
  return [
    path(
      `M${corner(-half, w)}L${corner(half, w)}L${corner(half, -w)}L${corner(-half, -w)}zM${corner(0, w)}L${corner(0, -w)}`,
      look,
    ),
    text(...around(x, y, half / 2 + 4, degrees), "N", look),
    text(...around(x, y, half / 2 + 4, degrees + 180), "S", look),
  ];
};

/** An open switch, from left to right. */
export const gap = (x: number, y: number, length: number, look: Look = {}) => [
  line(x, y, x + 14, y, look),
  line(x + 14, y, x + length - 18, y - 22, look),
  line(x + length - 14, y, x + length, y, look),
];

/**
 * The voltage that a shunt generator makes at 1000 rpm for a field current in
 * amperes. Its critical resistance is 240 ohms.
 */
export const magnetized = (current: number) => 8 + 240 * Math.tanh(current);

/** Where the field of a brushless motor points in each of its six steps. */
export const stepAngle = (step: number) => (step * 60) % 360;

/**
 * A cut through a brushless motor with coils A, B and C, and its magnet turned
 * to an angle. Its parts are coils, magnet and sensor.
 */
export const brushless = (x: number, y: number, degrees: number): Draw => [
  circle(x, y, 190, [], { part: "frame" }),
  (["A", "B", "C"] as const).map((name, i) => {
    const turn = 90 + i * 120;
    const corner = (r: number, side: number) => {
      const [a, b] = around(x, y, r, turn);
      const [c, d] = around(0, 0, side, turn + 90);
      return `${round(a + c)} ${round(b + d)}`;
    };
    return [
      path(
        `M${corner(188, 30)}L${corner(112, 30)}M${corner(188, -30)}L${corner(112, -30)}` +
          `M${corner(112, 48)}L${corner(112, -48)}` +
          [130, 148, 166]
            .map((r) => `M${corner(r - 5, 40)}L${corner(r + 5, -40)}`)
            .join(""),
        { part: "coils" },
      ),
      text(...around(x, y, 214, turn), name, { part: "coils" }),
    ];
  }),
  circle(x, y, 100, [], { part: "magnet" }),
  magnet(x, y, 176, 62, degrees, { part: "magnet", tone: "action" }),
];

/**
 * The torque of an induction motor as a share of its highest one. `ratio` is
 * its rotor resistance over its standstill reactance.
 */
export const pull = (slip: number, ratio: number) =>
  slip <= 0 ? 0 : 2 / (ratio / slip + slip / ratio);

/**
 * The start of a 230 V, 50 Hz capacitor motor: 6 and 5 ohms in the main coil,
 * 10 and 4 ohms in the second one. Gives the angle between the two currents,
 * the second current and the torque as a share of the highest one.
 */
export const secondCoil = (microfarads: number) => {
  const deep = 1e6 / (2 * Math.PI * 50 * microfarads) - 4;
  const lead = (Math.atan2(deep, 10) * 180) / Math.PI;
  const lag = (Math.atan2(5, 6) * 180) / Math.PI;
  const angle = lag + lead;
  const amps = 230 / Math.hypot(10, deep);
  const highest = (23 * (1 + Math.sin((lag * Math.PI) / 180))) / 2;
  const torque = (amps * Math.sin((angle * Math.PI) / 180)) / highest;
  return { lag, lead, angle, amps, torque };
};

/** A lamp. The brighter it is, from 0 to 1, the longer its rays. */
export const lamp = (
  x: number,
  y: number,
  r: number,
  look: Look = {},
  bright = 0,
): Draw => {
  const d = r * 0.7;
  return [
    circle(x, y, r, [], look),
    path(
      `M${x - d} ${y - d}L${x + d} ${y + d}M${x + d} ${y - d}L${x - d} ${y + d}`,
      look,
    ),
    bright > 0.05
      ? Array.from({ length: 12 }, (_, i) =>
          line(
            ...around(x, y, r + 8, i * 30),
            ...around(x, y, r + 8 + 26 * bright, i * 30),
            look,
          ),
        )
      : [],
  ];
};

/** A rotor whose poles stick out. With `bars` it has a damper winding. */
export const salient = (
  x: number,
  y: number,
  r: number,
  angles: number[],
  { bars, ...look }: Look & { bars?: Look } = {},
): Draw => {
  const at = (away: number, across: number, degrees: number) => {
    const [a, b] = around(x, y, away, degrees);
    const [c, d] = around(0, 0, across, degrees + 90);
    return `${round(a + c)} ${round(b + d)}`;
  };
  const wide = angles.length > 2 ? 28 : 42;
  return [
    circle(x, y, r * 0.3, [], look),
    angles.map((degrees) => {
      const [x1, y1] = around(x, y, r, degrees - wide);
      const [x2, y2] = around(x, y, r, degrees + wide);
      const neck = r * 0.17;
      return [
        path(
          `M${at(r * 0.25, -neck, degrees)}L${at(r * 0.66, -neck, degrees)}` +
            `L${at(r * 0.66, -r * 0.42, degrees)}L${x1} ${y1}A${r} ${r} 0 0 0 ${x2} ${y2}` +
            `L${at(r * 0.66, r * 0.42, degrees)}L${at(r * 0.66, neck, degrees)}L${at(r * 0.25, neck, degrees)}`,
          look,
        ),
        bars
          ? [-28, -14, 0, 14, 28].map((turn) =>
              dot(...around(x, y, r * 0.88, degrees + turn), bars),
            )
          : [],
      ];
    }),
  ];
};

/**
 * A synchronous motor with 230 V and 10 ohms per phase, a back voltage and a
 * load in kW. `ahead` is its reactive current: above zero the current leads.
 * `share` is the load as a share of the highest one, above 1 it falls out.
 */
export const inStep = (back: number, load: number) => {
  const across = (load * 1000 * 10) / (3 * 230);
  const share = across / back;
  const along = Math.sqrt(Math.max(0, back * back - across * across));
  const active = across / 10;
  const ahead = (along - 230) / 10;
  const amps = Math.hypot(active, ahead);
  return {
    share,
    angle: (Math.asin(Math.min(1, share)) * 180) / Math.PI,
    active,
    ahead,
    amps,
    factor: active / amps,
  };
};

/**
 * A variable reluctance stepper motor with six poles and four rotor teeth,
 * turned by some degrees. `on` names the coils with current, such as "AB".
 */
export const stepper = (
  x: number,
  y: number,
  degrees: number,
  on: string,
  look: Look = {},
): Draw => {
  const bar = (from: number, to: number, half: number, turn: number) => {
    const at = (r: number, side: number) => {
      const [a, b] = around(x, y, r, turn);
      const [c, d] = around(0, 0, side, turn + 90);
      return `${round(a + c)} ${round(b + d)}`;
    };
    return `M${at(from, half)}L${at(to, half)}L${at(to, -half)}L${at(from, -half)}`;
  };
  return [
    circle(x, y, 160, [], look),
    [90, 30, 330, 270, 210, 150].map((turn, i) => {
      const name = "ABC"[i % 3];
      const lit: Look = on.includes(name) ? { ...look, tone: "action" } : look;
      return [
        path(bar(158, 100, 21, turn), lit),
        path(
          [114, 126, 138, 150]
            .map((r) => {
              const [a, b] = around(x, y, r - 3, turn);
              const [c, d] = around(x, y, r + 3, turn);
              const [e, f] = around(0, 0, 30, turn + 90);
              return `M${round(a + e)} ${round(b + f)}L${round(c - e)} ${round(d - f)}`;
            })
            .join(""),
          lit,
        ),
        text(...around(x, y, 184, turn), name, lit),
      ];
    }),
    [0, 90, 180, 270].map((turn) =>
      path(bar(48, 94, 20, turn + degrees), look),
    ),
    circle(x, y, 48, [], look),
    dot(...around(x, y, 74, 90 + degrees), look),
  ];
};

/**
 * How a servo moves from 0 to 90 degrees in 1.5 seconds. The gain pulls it to
 * its target, the speed feedback holds it back. `late` is the time after which
 * it stays within 2% of the target.
 */
export const follow = (gain: number, hold: number) => {
  const dt = 0.0025;
  const way = [0];
  let speed = 0;
  let late = 0;
  for (let i = 1; i <= 600; i++) {
    const at = way[i - 1];
    speed += (gain * (90 - at) - hold * speed) * dt;
    way.push(at + speed * dt);
    if (Math.abs(way[i] - 90) > 1.8) late = i * dt;
  }
  return {
    late,
    over: Math.max(0, (Math.max(...way) / 90 - 1) * 100),
    at: (seconds: number) => way[Math.min(600, Math.round(seconds / dt))],
  };
};

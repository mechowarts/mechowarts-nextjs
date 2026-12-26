import {
  arrow,
  capacitor,
  circle,
  coil,
  dot,
  ground,
  line,
  opAmp,
  path,
  resistor,
  source,
  text,
  type Draw,
  type Look,
} from "@/lib/lessons/draw";

/**
 * A Wheatstone bridge as two dividers side by side, with the meter between
 * them. The arms are parts: a over b on the left, c over d on the right.
 */
export const bridge = (
  [a, b, c, d]: string[],
  { meter = "V_o", supply = "V_s" } = {},
): Draw => [
  source(70, 40, 340, supply, { down: true, part: "supply" }),
  line(70, 40, 500, 40, { part: "supply" }),
  line(70, 380, 500, 380, { part: "supply" }),
  resistor(240, 40, 170, a, { down: true, other: true, part: "a left" }),
  resistor(240, 210, 170, b, { down: true, other: true, part: "b left" }),
  resistor(500, 40, 170, c, { down: true, part: "c right" }),
  resistor(500, 210, 170, d, { down: true, part: "d right" }),
  dot(240, 210),
  dot(500, 210),
  line(240, 210, 330, 210, { part: "meter" }),
  line(410, 210, 500, 210, { part: "meter" }),
  circle(370, 210, 40, meter, { part: "meter", tone: "action" }),
];

/** The arrow through a resistor that changes with what it measures. */
export const changes = (x: number, y: number, look?: Look) =>
  arrow(x - 30, y + 34, x + 30, y - 34, { tone: "action", ...look });

/** An arrow whose shaft flows, and whose head stands still. */
export const flow = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  look?: Look,
): Draw => {
  const long = Math.hypot(x2 - x1, y2 - y1);
  const [x, y] = [((x2 - x1) / long) * 16, ((y2 - y1) / long) * 16];
  return [
    path(`M${x1} ${y1}L${x2 - x} ${y2 - y}`, { ...look, moves: true }),
    arrow(x2 - x / 2, y2 - y / 2, x2, y2, look),
  ];
};

/** A smooth line through points that a function gives. */
export const trace = (
  f: (x: number) => [number, number],
  from: number,
  to: number,
  look?: Look & { moves?: boolean },
  count = 80,
) =>
  path(
    "M" +
      Array.from({ length: count + 1 }, (_, i) =>
        f(from + ((to - from) * i) / count)
          .map((one) => one.toFixed(1))
          .join(" "),
      ).join("L"),
    look,
  );

/**
 * An LVDT as a circuit: the primary coil at the left, the two secondary coils
 * against each other at the right. `up` moves the core, from -60 to 60.
 */
export const lvdt = (up = 0): Draw => [
  source(70, 110, 200, "~", { down: true, part: "primary" }),
  path("M70 110H200M70 310H200", { part: "primary" }),
  coil(200, 110, 200, "", { down: true, part: "primary" }),
  text(135, 210, "V_p", { part: "primary" }),
  path(`M285 ${150 - up}h36v120h-36z`, {
    part: "core",
    tone: "action",
    fill: true,
  }),
  text(303, 366, "core", { part: "core", tone: "action" }),
  coil(400, 40, 170, "V_1", { down: true, part: "one" }),
  coil(400, 210, 170, "V_2", { down: true, part: "two" }),
  dot(376, 66, { part: "one" }),
  dot(376, 354, { part: "two" }),
  path("M400 40H560M400 380H560", { part: "out" }),
  dot(560, 40, { part: "out" }),
  dot(560, 380, { part: "out" }),
];

/**
 * A small op-amp with its tip at x, y: 90 wide and 100 high. The inputs are at
 * x - 90, 25 above and 25 below. The upper one is the minus, unless `plusUp`.
 */
export const amp = (
  x: number,
  y: number,
  { plusUp, ...look }: Look & { plusUp?: boolean } = {},
): Draw => {
  const plus = plusUp ? y - 25 : y + 25;
  const minus = plusUp ? y + 25 : y - 25;
  return [
    path(`M${x - 90} ${y - 50}V${y + 50}L${x} ${y}Z`, look),
    path(
      `M${x - 80} ${minus}h14M${x - 80} ${plus}h14M${x - 73} ${plus - 7}v14`,
      look,
    ),
  ];
};

/** One beat of the heart, with `x` counted in beats. Its peak is 1. */
export const beat = (x: number) => {
  const t = x - Math.floor(x);
  const bump = (at: number, wide: number) =>
    Math.exp(-(((t - at) / wide) ** 2));
  return (
    bump(0.4, 0.02) -
    0.18 * bump(0.45, 0.02) +
    0.12 * bump(0.25, 0.05) +
    0.25 * bump(0.68, 0.07)
  );
};

/**
 * The op-amp filter with v_i on its minus input. A capacitor in `front` stops
 * slow signals, one in the feedback, `back`, stops fast ones. Parts: in, cap,
 * back, rf, amp. With both capacitors they are called C_i and C_f.
 */
export const inverting = ({
  front,
  back,
}: {
  front?: boolean;
  back?: boolean;
}): Draw => {
  const both = front && back;
  const cap = { part: "cap", tone: "action" } as const;
  const y = back ? 130 : 110;
  return [
    opAmp(470, 270, { part: "amp" }),
    line(300, 230, 340, 230, { part: "amp" }),
    dot(300, 230, { part: "amp" }),
    path("M340 310H320V330", { part: "amp" }),
    ground(320, 330, { part: "amp" }),
    line(470, 270, 590, 270, { part: "amp" }),
    dot(520, 270, { part: "amp" }),
    text(622, 270, "v_o", { part: "amp", tone: "action" }),
    text(48, 230, "v_i", { part: "in", tone: "action" }),
    front
      ? [
          capacitor(80, 230, 100, both ? "C_i" : "C", cap),
          resistor(180, 230, 120, "R_i", { part: "in" }),
        ]
      : resistor(80, 230, 220, "R_i", { part: "in" }),
    path(`M300 230V${back ? 40 : y}M520 270V${back ? 40 : y}`, {
      part: "back",
    }),
    resistor(300, y, 220, "R_f", { part: "back rf" }),
    back
      ? [
          capacitor(300, 40, 220, both ? "C_f" : "C", cap),
          dot(300, y, { part: "back" }),
          dot(520, y, { part: "back" }),
        ]
      : [],
  ];
};

/** A sample on a curve, bigger than a dot of a circuit. */
export const bead = (x: number, y: number, look?: Look) =>
  path(
    `M${Math.round(x) - 8} ${Math.round(y)}a8 8 0 1 0 16 0a8 8 0 1 0 -16 0z`,
    { ...look, fill: true },
  );

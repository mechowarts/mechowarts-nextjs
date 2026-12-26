import {
  arrow,
  box,
  capacitor,
  cell,
  circle,
  dot,
  graph,
  line,
  path,
  placeIn,
  text,
  type Draw,
  type Graph,
  type Look,
} from "@/lib/lessons/draw";

/** The axes that a signal is drawn on. */
export type Frame = Omit<Graph, "curves">;

/** A line through points of a graph. Its jumps and corners stay sharp. */
export const pieces = (
  frame: Frame,
  points: [number, number][],
  look?: Look & { moves?: boolean; fill?: boolean },
): Draw =>
  path(
    "M" + points.map(([a, b]) => placeIn(frame)(a, b).join(" ")).join("L"),
    look,
  );

/** An impulse: an arrow from the axis, with its area beside the tip. */
export function impulse(
  frame: Frame,
  t: number,
  high: number,
  area = "",
  look?: Look,
): Draw {
  const [x, y] = placeIn(frame)(t, high);
  const [, zero] = placeIn(frame)(t, 0);
  return [
    arrow(x, zero, x, y, look),
    area ? text(x + 12, y + 4, area, { ...look, at: "start" }) : [],
  ];
}

/** The area under a curve, as thin upright lines. */
export function area(
  frame: Frame,
  f: (x: number) => number,
  [from, to, count]: [from: number, to: number, count: number],
  look?: Look,
): Draw {
  const place = placeIn(frame);
  return path(
    Array.from({ length: count }, (_, i) => {
      const a = from + ((to - from) * (i + 0.5)) / count;
      const [x, y] = place(a, f(a));
      return `M${x} ${place(a, 0)[1]}V${y}`;
    }).join(""),
    look,
  );
}

/** Samples of a signal: a stick with a dot for each. */
export const sticks = (
  frame: Frame,
  samples: [number, number][],
  look?: Look,
): Draw => {
  const place = placeIn(frame);
  return samples.map(([a, b]) => {
    const [x, y] = place(a, b);
    return [
      line(x, place(a, 0)[1], x, y, look),
      path(`M${x - 6} ${y}a6 6 0 1 0 12 0a6 6 0 1 0 -12 0z`, {
        ...look,
        fill: true,
      }),
    ];
  });
};

/** Only the axes, for signals that are drawn with `pieces`. */
export const axes = (frame: Frame): Draw => graph(frame);

/** Where signals meet in a block diagram. The words are its signs. */
export const adder = (x: number, y: number, look?: Look): Draw => [
  circle(x, y, 24, [], look),
  path(`M${x - 11} ${y}h22M${x} ${y - 11}v22`, look),
];

/** A switch on a wire that runs to the right. It is 70 long. */
export const contact = (x: number, y: number, look?: Look): Draw => [
  dot(x, y, look),
  dot(x + 70, y, look),
  line(x, y, x + 58, y - 34, look),
];

/** A battery on a wire that runs down, with its voltage on the left. */
export const battery = (
  x: number,
  y: number,
  length: number,
  name: string,
  look?: Look,
): Draw => [
  cell(x, y, length, "", { ...look, down: true }),
  text(x - 36, y + length / 2, name, { ...look, at: "end" }),
];

/** A capacitor on a wire that runs down, with its name clear of the plates. */
export const condenser = (
  x: number,
  y: number,
  length: number,
  name: string,
  look?: Look,
): Draw => [
  capacitor(x, y, length, "", { ...look, down: true }),
  text(x + 34, y + length / 2, name, { ...look, at: "start" }),
];

/** A pole in the plane of s. Its middle is at (x, y). */
export const pole = (x: number, y: number, look?: Look): Draw =>
  path(`M${x - 11} ${y - 11}l22 22m0 -22l-22 22`, look);
/** A zero in the plane of s. */
export const zero = (x: number, y: number, look?: Look): Draw =>
  circle(x, y, 11, [], look);

/**
 * A loop: the input, a sum, a block, and the way back, which is subtracted.
 * Two names for its block are a fraction. Without a name for the other block,
 * the way back is only a line. Its parts are "ahead" and "back".
 */
export const feedback = (name: string | [string, string], back = ""): Draw => {
  const way: Look = { part: "back", tone: "action" };
  return [
    text(40, 120, "X", { part: "ahead" }),
    arrow(65, 120, 166, 120, { part: "ahead" }),
    adder(192, 120, { part: "ahead back" }),
    text(160, 165, "−", { part: "back" }),
    arrow(218, 120, 256, 120, { part: "ahead" }),
    Array.isArray(name)
      ? [
          box(260, 65, 220, 110, [], { part: "ahead" }),
          text(370, 93, name[0], { part: "ahead" }),
          line(275, 120, 465, 120, { part: "ahead" }),
          text(370, 147, name[1], { part: "ahead" }),
        ]
      : box(260, 70, 220, 100, name, { part: "ahead" }),
    arrow(484, 120, 610, 120, { part: "ahead" }),
    text(640, 120, "Y", { part: "ahead" }),
    dot(545, 120, way),
    path("M545 120V310", way),
    back
      ? [
          arrow(545, 310, 444, 310, way),
          box(300, 260, 140, 100, back, way),
          path("M296 310H192", way),
        ]
      : path("M545 310H192", way),
    arrow(192, 310, 192, 147, way),
  ];
};

// ---- Mechanical parts. They run to the right from (x, y). ------------------

/** A spring, with its name above it. */
export const spring = (
  x: number,
  y: number,
  length: number,
  name = "",
  look?: Look,
): Draw => {
  const from = x + (length - 80) / 2;
  const turns = Array.from(
    { length: 8 },
    (_, i) => `L${from + 5 + i * 10} ${y + (i % 2 ? 16 : -16)}`,
  );
  return [
    path(
      `M${x} ${y}H${from}${turns.join("")}L${from + 80} ${y}H${x + length}`,
      {
        ...look,
      },
    ),
    name ? text(x + length / 2, y - 38, name, look) : [],
  ];
};
/** A damper: a piston in a pot of oil, with its name above it. */
export const damper = (
  x: number,
  y: number,
  length: number,
  name = "",
  look?: Look,
): Draw => {
  const from = x + (length - 56) / 2;
  return [
    path(
      `M${x} ${y}H${from}M${from + 56} ${y - 20}H${from}V${y + 20}H${from + 56}M${from + 30} ${y - 13}v26m0 -13H${x + length}`,
      look,
    ),
    name ? text(x + length / 2, y - 42, name, look) : [],
  ];
};
/** What does not move. Its open side is on the right, or on the left. */
export const wall = (
  x: number,
  y: number,
  h: number,
  side: "left" | "right" = "left",
  look?: Look,
): Draw =>
  path(
    `M${x} ${y}v${h}` +
      Array.from(
        { length: Math.floor(h / 24) },
        (_, i) => `M${x} ${y + 6 + i * 24}l${side === "left" ? -14 : 14} 14`,
      ).join(""),
    look,
  );
/** The way that something moves, above it. */
export const motion = (
  x: number,
  y: number,
  name: string,
  look?: Look,
): Draw => [
  line(x, y - 14, x, y + 14, look),
  arrow(x, y, x + 60, y, look),
  text(x + 74, y, name, { ...look, at: "start" }),
];
/** A mesh current that runs clockwise around its name. */
export const mesh = (x: number, y: number, name: string, look?: Look): Draw => [
  path(`M${x - 28} ${y + 16}A32 32 0 1 1 ${x + 32} ${y + 4}`, look),
  arrow(x + 32, y + 2, x + 28, y + 17, look),
  text(x, y, name, look),
];

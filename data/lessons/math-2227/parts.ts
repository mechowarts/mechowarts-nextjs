import {
  arrow,
  dot,
  line,
  path,
  text,
  type Draw,
  type Look,
} from "@/lib/lessons/draw";

export type Point = [number, number];
type Along = Look & { moves?: boolean };

const round = (value: number) => Math.round(value * 10) / 10;
const rad = (degrees: number) => (degrees * Math.PI) / 180;

/** A curve through the places on the sheet that `f` gives. */
export function trace(
  f: (t: number) => Point,
  from: number,
  to: number,
  look?: Along,
  count = 60,
): Draw {
  const points = Array.from({ length: count + 1 }, (_, i) =>
    f(from + ((to - from) * i) / count)
      .map(round)
      .join(" "),
  );
  return path("M" + points.join("L"), look);
}

/** The point of an arrow at (x, y), which looks along `angle` in degrees. */
export function head(x: number, y: number, angle: number, look?: Look): Draw {
  const wing = (turn: number) =>
    `${round(x - 15 * Math.cos(rad(angle) + turn))} ${round(y + 15 * Math.sin(rad(angle) + turn))}`;
  return path(`M${wing(0.45)}L${round(x)} ${round(y)}L${wing(-0.45)}`, look);
}

/** Slanted thin lines over the part of the sheet that is `inside`. */
export function hatch(
  inside: (x: number, y: number) => boolean,
  look: Look = { tone: "soft" },
  [left, top, right, bottom] = [0, 0, 680, 420],
  gap = 22,
): Draw {
  let d = "";
  for (let sum = left + top + gap; sum < right + bottom; sum += gap) {
    let start: Point | undefined;
    let last: Point = [0, 0];
    for (let x = left; x <= right + 3; x += 3) {
      const y = sum - x;
      const here = x <= right && y >= top && y <= bottom && inside(x, y);
      if (here) {
        start ??= [x, y];
        last = [x, y];
      } else if (start) {
        if (last[0] - start[0] > 5)
          d += `M${start[0]} ${start[1]}L${last[0]} ${last[1]}`;
        start = undefined;
      }
    }
  }
  return path(d || "M0 0", look);
}

/**
 * A plane with axes. Everything it draws takes the numbers of the plane, and
 * `at` gives their place on the sheet.
 */
export function plane({
  zero = [340, 210] as Point,
  unit = 60,
  left = 290,
  right = 290,
  up = 180,
  down = 180,
  names = ["x", "y"],
} = {}) {
  const [x0, y0] = zero;
  const at = (x: number, y: number): Point => [
    round(x0 + x * unit),
    round(y0 - y * unit),
  ];
  const arc = (
    x: number,
    y: number,
    r: number,
    from: number,
    to: number,
    look?: Along,
  ) =>
    trace(
      (t) => at(x + r * Math.cos(rad(t)), y + r * Math.sin(rad(t))),
      from,
      to,
      look,
      Math.max(8, Math.ceil(Math.abs(to - from) / 6)),
    );
  return {
    at,
    axes: [
      arrow(x0 - left, y0, x0 + right, y0),
      arrow(x0, y0 + down, x0, y0 - up),
      text(x0 + right - 4, y0 + 28, names[0], { at: "end" }),
      text(x0 + 16, y0 - up + 6, names[1], { at: "start" }),
    ] as Draw,
    dot: (x: number, y: number, look?: Look) => dot(...at(x, y), look),
    /** A cross, for a point where something goes wrong. */
    cross: (x: number, y: number, look?: Look) => {
      const [a, b] = at(x, y);
      return path(
        `M${a - 8} ${b - 8}l16 16M${a - 8} ${b + 8}l16 -16`,
        look,
      ) as Draw;
    },
    line: (x1: number, y1: number, x2: number, y2: number, look?: Look) =>
      line(...at(x1, y1), ...at(x2, y2), look),
    arrow: (x1: number, y1: number, x2: number, y2: number, look?: Look) =>
      arrow(...at(x1, y1), ...at(x2, y2), look),
    /** Angles are in degrees, and grow against the clock. */
    arc,
    circle: (x: number, y: number, r: number, look?: Along) =>
      arc(x, y, r, 0, 360, look),
    /** An arc with the point of an arrow at its end. */
    turn: (
      x: number,
      y: number,
      r: number,
      from: number,
      to: number,
      look?: Look,
    ): Draw => [
      arc(x, y, r, from, to, look),
      head(
        ...at(x + r * Math.cos(rad(to)), y + r * Math.sin(rad(to))),
        to + (to > from ? 84 : -84),
        look,
      ),
    ],
    trace: (
      f: (t: number) => Point,
      from: number,
      to: number,
      look?: Along,
      count?: number,
    ) => trace((t) => at(...f(t)), from, to, look, count),
    hatch: (
      inside: (x: number, y: number) => boolean,
      look?: Look,
      gap?: number,
    ) =>
      hatch(
        (a, b) => inside((a - x0) / unit, (y0 - b) / unit),
        look,
        [
          Math.max(0, x0 - left),
          Math.max(0, y0 - up),
          Math.min(680, x0 + right),
          Math.min(420, y0 + down),
        ],
        gap,
      ),
  };
}

/** A number as it is written in a sentence: no long tails, and a real minus. */
export const tidy = (value: number, digits = 2) =>
  String(Number(value.toFixed(digits))).replace("-", "−");

/** A closed curve around the middle of the sheet, as one draws it by hand. */
export const region = (look?: Along, size = 160): Draw =>
  trace(
    (t) => [
      340 + size * (1.35 * Math.cos(t) + 0.12 * Math.cos(2 * t)),
      210 - size * (Math.sin(t) + 0.1 * Math.sin(3 * t)),
    ],
    0,
    2 * Math.PI,
    look,
    90,
  );

/** Bessel's function of the first kind, for whole n from 0 and x up to 25. */
export function bessel(n: number, x: number) {
  let term = 1;
  for (let k = 1; k <= n; k++) term *= x / 2 / k;
  let sum = term;
  for (let r = 1; r < 60; r++) {
    term *= -(x * x) / 4 / r / (n + r);
    sum += term;
  }
  return sum;
}

/** Legendre's polynomial of the degree n. */
export function legendre(n: number, x: number) {
  let [before, now] = [1, x];
  if (n === 0) return 1;
  for (let k = 1; k < n; k++)
    [before, now] = [now, ((2 * k + 1) * x * now - k * before) / (k + 1)];
  return now;
}

import {
  arrow,
  box,
  path,
  text,
  type Draw,
  type Look,
} from "@/lib/lessons/draw";

type Place = readonly [number, number];

/** A wire over these places, with an arrow at its end. */
export const wire = (places: Place[], look?: Look): Draw => {
  const [from, to] = places.slice(-2);
  return [
    places.length > 2
      ? path(
          places
            .slice(0, -1)
            .map((place, i) => `${i ? "L" : "M"}${place.join(" ")}`)
            .join(""),
          look,
        )
      : [],
    arrow(from[0], from[1], to[0], to[1], look),
  ];
};

/** A Simulink gain, 90 wide. `y` is its middle, and `back` turns it to the left. */
export const gain = (
  x: number,
  y: number,
  name: string,
  { back, ...look }: Look & { back?: boolean } = {},
): Draw => [
  path(
    back
      ? `M${x + 90} ${y - 44}V${y + 44}L${x} ${y}Z`
      : `M${x} ${y - 44}V${y + 44}L${x + 90} ${y}Z`,
    look,
  ),
  text(x + (back ? 58 : 32), y, name, look),
];

/** A block with a fraction. `y` is its middle. */
export const fraction = (
  x: number,
  y: number,
  w: number,
  top: string,
  bottom: string,
  look?: Look,
): Draw => [
  box(x, y - 40, w, 80, [], look),
  text(x + w / 2, y - 19, top, look),
  path(`M${x + 10} ${y}H${x + w - 10}`, look),
  text(x + w / 2, y + 20, bottom, look),
];

/** An integrator, 64 wide. `y` is its middle. */
export const integrator = (x: number, y: number, look?: Look) =>
  fraction(x, y, 64, "1", "s", look);

/** A step block, 56 wide. `y` is its middle. */
export const stepBlock = (x: number, y: number, look?: Look): Draw => [
  box(x, y - 26, 56, 52, [], look),
  path(`M${x + 10} ${y + 14}H${x + 28}V${y - 14}H${x + 46}`, look),
];

/** A scope, 64 wide. `y` is its middle. */
export const scope = (x: number, y: number, look?: Look): Draw => [
  box(x, y - 32, 64, 64, [], look),
  path(`M${x + 9} ${y - 22}h46v34h-46z`, look),
  path(`M${x + 14} ${y + 6}q8 -34 16 -14t20 -4`, look),
];

/** A sum with one sign for each input. The inputs are 46 apart, the first at `y`. */
export const sum = (x: number, y: number, signs: string, look?: Look): Draw => [
  box(x, y - 26, 44, 52 + 46 * (signs.length - 1), [], look),
  [...signs].map((sign, i) =>
    text(x + 20, y + 46 * i, sign === "-" ? "−" : sign, look),
  ),
];

export const spring = (x: number, y: number, length: number, look?: Look) => {
  const turns = 8;
  const step = (length - 40) / (turns * 2);
  const zigzag = Array.from(
    { length: turns * 2 },
    (_, i) => `l${step.toFixed(2)} ${i === 0 ? -14 : i % 2 ? 28 : -28}`,
  ).join("");
  return path(
    `M${x} ${y}h20${zigzag}L${x + length - 20} ${y}H${x + length}`,
    look,
  );
};

export const damper = (x: number, y: number, length: number, look?: Look) => {
  const middle = x + length / 2;
  return path(
    `M${x} ${y}H${middle - 26}M${middle + 30} ${y - 20}H${middle - 26}V${y + 20}H${middle + 30}M${middle + 6} ${y - 16}V${y + 16}M${middle + 6} ${y}H${x + length}`,
    look,
  );
};

/** A wall that stands on the left of `x`. */
export const wall = (x: number, y: number, h: number, look?: Look) =>
  path(
    `M${x} ${y}v${h}${Array.from(
      { length: Math.floor(h / 24) },
      (_, i) => `M${x} ${y + 6 + i * 24}l-18 16`,
    ).join("")}`,
    look,
  );

/** The answer to a unit step: how far on the way to its end, after `t`. */
export const stepAnswer = (w: number, z: number) => (t: number) => {
  if (t <= 0) return 0;
  if (Math.abs(z - 1) < 1e-3) return 1 - Math.exp(-w * t) * (1 + w * t);
  if (z < 1) {
    const root = Math.sqrt(1 - z * z);
    return (
      1 -
      Math.exp(-z * w * t) *
        (Math.cos(w * root * t) + (z / root) * Math.sin(w * root * t))
    );
  }
  const root = Math.sqrt(z * z - 1);
  const slow = w * (z - root);
  const fast = w * (z + root);
  return (
    1 -
    (fast * Math.exp(-slow * t) - slow * Math.exp(-fast * t)) / (fast - slow)
  );
};

/** Eight measured points for a straight line. */
export const points = [
  [1, 3.1],
  [2, 5.3],
  [3, 6.2],
  [4, 8.4],
  [5, 9.1],
  [6, 11.3],
  [7, 12.2],
  [8, 14.4],
] as const;

/** How well the line `a + b x` fits these points. */
export const score = (a: number, b: number) => {
  const mean = points.reduce((all, [, y]) => all + y, 0) / points.length;
  const left = points.reduce((all, [x, y]) => all + (y - a - b * x) ** 2, 0);
  const all = points.reduce((sum, [, y]) => sum + (y - mean) ** 2, 0);
  return { r2: 1 - left / all, rmse: Math.sqrt(left / points.length) };
};

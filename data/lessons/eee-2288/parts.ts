import {
  arrow,
  path,
  resistor,
  text,
  type Draw,
  type Look,
} from "@/lib/lessons/draw";

/** Drawings that several lessons of EEE 2288 share. */

const round = (value: number) => Math.round(value * 10) / 10;

/** A number without the noise of floating point, for texts. */
export const tidy = (value: number, digits = 2) =>
  Number(value.toFixed(digits));

/** An LED on a wire that runs down, 34 high, with its light to the right. */
export const led = (x: number, y: number, look?: Look): Draw => [
  path(`M${x - 20} ${y}h40l-20 34zM${x - 20} ${y + 34}h40`, look),
  arrow(x + 26, y + 14, x + 48, y - 6, look),
  arrow(x + 30, y + 32, x + 52, y + 12, look),
];

/** A machine seen from the side. Its shaft leaves on the right or left. */
export const machine = (
  x: number,
  y: number,
  w: number,
  h: number,
  name: string,
  { left, ...look }: Look & { left?: boolean } = {},
): Draw => [
  path(
    `M${x} ${y}h${w}v${h}h${-w}zM${x + 14} ${y + h}v16h30v-16M${x + w - 44} ${y + h}v16h30v-16` +
      (left
        ? `M${x} ${y + h / 2 - 9}h-34v18h34`
        : `M${x + w} ${y + h / 2 - 9}h34v18h-34`),
    look,
  ),
  text(x + w / 2, y + h / 2, name, look),
];

/** A potentiometer from top to bottom, with its slider on the right. */
export const pot = (
  x: number,
  y: number,
  length: number,
  look?: Look,
): Draw => [
  resistor(x, y, length, "", { ...look, down: true }),
  arrow(x + 50, y + length / 2, x + 15, y + length / 2, look),
];

/** The points of a curve on the sheet, as a path. */
export const curve = (f: (t: number) => [number, number], count = 80): string =>
  "M" +
  Array.from({ length: count + 1 }, (_, i) =>
    f(i / count)
      .map(round)
      .join(" "),
  ).join("L");

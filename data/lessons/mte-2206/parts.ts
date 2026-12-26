import {
  arrow,
  path,
  resistor,
  type Draw,
  type Look,
} from "@/lib/lessons/draw";

/** A number without the noise of floating point, for texts. */
export const tidy = (value: number, digits = 2) =>
  Number(value.toFixed(digits));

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

/** An LED on a wire that runs down, 34 high, with its light to the right. */
export const led = (x: number, y: number, look?: Look): Draw => [
  path(`M${x - 20} ${y}h40l-20 34zM${x - 20} ${y + 34}h40`, look),
  arrow(x + 26, y + 14, x + 48, y - 6, look),
  arrow(x + 30, y + 32, x + 52, y + 12, look),
];

/** A lamp on a panel: filled when it is on. */
export const lamp = (x: number, y: number, on: boolean, look?: Look): Draw => [
  path(`M${x - 18} ${y}a18 18 0 1 0 36 0a18 18 0 1 0 -36 0z`, {
    ...look,
    fill: on,
    ...(on ? { tone: "action" as const } : {}),
  }),
];

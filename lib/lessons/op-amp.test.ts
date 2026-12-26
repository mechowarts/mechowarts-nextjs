import { expect, it } from "vitest";
import {
  allBuilt,
  builtFrom,
  newDrill,
  noiseGain,
  RESISTORS,
  rounds,
  solves,
  START,
  termsOf,
  type Chosen,
  type OpAmp,
} from "./op-amp";

/**
 * Works out the same circuit from its node voltages instead: no current into
 * the op-amp, and both inputs at one voltage. The lesson's shortcut has to agree.
 */
function output(
  { feedback, minus, ground, plus }: OpAmp,
  vPlus: number,
  vMinus: number[],
) {
  const node =
    plus === "ground"
      ? 0
      : plus === "straight"
        ? vPlus
        : (vPlus * plus.bottom) / (plus.top + plus.bottom);
  const into =
    minus.reduce((sum, r, i) => sum + (vMinus[i] - node) / r, 0) +
    (ground ? -node / ground : 0);
  return node - into * feedback;
}

it.each<[string, OpAmp, number, number[]]>([
  [
    "4V1 - 2V2 - 3V3, the circuit of the lesson",
    { feedback: 60, minus: [30, 20], plus: { top: 10, bottom: 20 } },
    4,
    [-2, -3],
  ],
  [
    "5V1 - 2V2, with a resistor to ground",
    { feedback: 60, minus: [30], ground: 30, plus: "straight" },
    5,
    [-2],
  ],
  [
    "minus terms only",
    { feedback: 60, minus: [30, 20], plus: "ground" },
    0,
    [-2, -3],
  ],
])("solves %s", (_, circuit, plus, minus) => {
  const terms = termsOf(circuit);
  expect(terms.plus).toBeCloseTo(plus);
  terms.minus.forEach((term, i) => expect(term).toBeCloseTo(minus[i]));
  // One volt at each input in turn, the way the lesson says to check it.
  const off = minus.map(() => 0);
  expect(output(circuit, 1, off)).toBeCloseTo(plus);
  minus.forEach((term, i) =>
    expect(output(circuit, 0, off.with(i, 1))).toBeCloseTo(term),
  );
});

/** Every way to set the sliders of one circuit. */
function* settings(names: string[]): Generator<Chosen> {
  if (!names.length) return yield {};
  for (const rest of settings(names.slice(1)))
    for (const value of RESISTORS) yield { [names[0]]: value, ...rest };
}

it("has an answer for every circuit to build, and never starts on it", () => {
  for (const round of rounds) {
    const right = [...settings(round.choose)].filter((chosen) =>
      solves(builtFrom(round, chosen)!, round.wanted),
    );
    expect(right.length).toBeGreaterThan(0);
    const start = Object.fromEntries(round.choose.map((n) => [n, START]));
    expect(solves(builtFrom(round, start)!, round.wanted)).toBe(false);
  }
});

it("only accepts all circuits together", () => {
  const right: Chosen[] = [
    { minus1: 20, minus2: 10 },
    { minus1: 60, minus2: 20, top: 30, bottom: 20 },
    { minus1: 30, ground: 20 },
  ];
  expect(allBuilt(right)).toBe(true);
  expect(allBuilt(right.slice(0, 2))).toBe(false);
  expect(allBuilt(right.with(1, { ...right[1], top: 20 }))).toBe(false);
  expect(allBuilt(right.with(0, {}))).toBe(false);
  expect(allBuilt([])).toBe(false);
});

it("makes questions that can be done without a calculator", () => {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 500; i++) {
    const { wanted, circuit, gain } = newDrill(random);
    const { top, bottom } = circuit.plus as { top: number; bottom: number };
    for (const resistor of [...circuit.minus, top, bottom]) {
      expect(Number.isInteger(resistor)).toBe(true);
      expect(resistor).toBeGreaterThan(0);
    }
    expect(noiseGain(circuit)).toBeCloseTo(gain);
    expect(wanted.plus).toBeLessThan(gain);
    expect(output(circuit, 1, [0, 0])).toBeCloseTo(wanted.plus);
    expect(output(circuit, 0, [1, 0])).toBeCloseTo(wanted.minus[0]);
    expect(output(circuit, 0, [0, 1])).toBeCloseTo(wanted.minus[1]);
  }
});

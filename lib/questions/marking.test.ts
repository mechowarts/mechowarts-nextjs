import { expect, it } from "vitest";
import {
  askedWhere,
  isRight,
  manageHref,
  notANumber,
  questionsHref,
  readNumber,
  total,
} from "./marking";

it.each([
  ["5", 5],
  [" -0.25 ", -0.25],
  ["−3", -3],
  [".5", 0.5],
  ["1,500", 1500],
  ["12,345,678.5", 12345678.5],
  ["3/4", 0.75],
  ["2.5e-3", 0.0025],
  ["2.5x10^-3", 0.0025],
  ["2.5 × 10^(-3)", 0.0025],
  ["2.5×10⁻³", 0.0025],
  ["৩.১৪", 3.14],
  ["-১,৫০০", -1500],
  ["1,50,000", 150000],
  ["২.৫x10^-৩", 0.0025],
  ["", null],
  ["1,5", null],
  ["5 V", null],
  ["1/0", null],
  ["1/2/3", null],
  ["Infinity", null],
  ["5²", null],
  ["about 5", null],
])("reads %j as %s", (text, value) => {
  const read = readNumber(text);
  if (value === null) expect(read).toBeNull();
  else expect(read).toBeCloseTo(value, 10);
});

it.each([
  // The two signs for micro, and the letter beside them on the keyboard.
  [
    "µF",
    ["211.44 µF", "211.44 μF", "211.44uF", "২১১.৪৪ µF", "211.44 microfarad"],
  ],
  ["Ω", ["211.44 Ω", "211.44Ω", "211.44 ohm", "211.44 Ohms"]],
  ["ohm", ["211.44 Ω"]],
  ["kΩ", ["211.44 kΩ", "211.44 kohm", "211.44K ohm", "211.44 kilo-ohms"]],
  ["°C", ["211.44 °C", "211.44º C", "211.44 ℃", "211.44 deg C", "211.44 C"]],
  ["°", ["211.44°", "211.44 degrees", "211.44 deg"]],
  ["degrees", ["211.44°"]],
  ["%", ["211.44%", "211.44 percent"]],
  ["V", ["211.44v", "211.44 volts", "211.44 V.", "211.44 (V)"]],
  ["N·m", ["211.44 Nm", "211.44 N.m", "211.44 N-m", "211.44 N m"]],
  ["m/s²", ["211.44 m/s^2", "211.44 m/s2", "211.44 ms^-2", "211.44 ms⁻²"]],
  ["MW/m^2", ["211.44 MW/m²"]],
  ["kJ/kg", ["211.44 kJ/kg", "211.44 kj per kg"]],
  ["rpm", ["211.44 RPM", "211.44 rev/min", "211.44 r.p.m."]],
  ["min", ["211.44 MIN", "211.44 minutes"]],
  ["Tk.", ["211.44 tk", "211.44 taka", "২১১.৪৪ টাকা"]],
  ["crore dollars", ["211.44 crore dollars"]],
])("reads a number with its own unit, %s", (unit, all) => {
  for (const text of all)
    expect([text, readNumber(text, unit)]).toEqual([text, 211.44]);
});

it("reads every kind of number before a unit", () => {
  expect(readNumber("3/4 V", "V")).toBe(0.75);
  expect(readNumber("2.5x10^-3 m2", "m²")).toBeCloseTo(0.0025, 12);
  expect(readNumber("2.5×10⁻³ m²", "m²")).toBeCloseTo(0.0025, 12);
  expect(readNumber("5e3 V", "V")).toBe(5000);
  expect(readNumber("1,500 rpm", "rpm")).toBe(1500);
  expect(readNumber("5", "V")).toBe(5);
});

it.each([
  ["0.21144 mF", "µF"],
  ["211.44 F", "µF"],
  ["211.44 pF", "µF"],
  ["5 mV", "V"],
  ["5 kV", "V"],
  ["5 k", "kΩ"],
  // Mega is not milli.
  ["5 MV", "mV"],
  ["5 mΩ", "MΩ"],
  ["5 mm", "m"],
  ["5 m/s", "m/s²"],
  ["5 A", "V"],
  ["5 V", null],
  ["V", "V"],
  ["5 V V", "V"],
])("does not read %j when the unit is %s", (text, unit) => {
  expect(readNumber(text, unit)).toBeNull();
});

const key = {
  kind: "number" as const,
  answerIndex: null,
  answerValue: -200,
  tolerancePercent: 2,
  unit: null,
};

it("marks a number within its tolerance, on both sides", () => {
  expect(isRight(key, "-196")).toBe(true);
  expect(isRight(key, "-204")).toBe(true);
  expect(isRight(key, "-195.9")).toBe(false);
  expect(isRight(key, "200")).toBe(false);
  expect(isRight(key, "about 200")).toBe(false);
  expect(isRight(key, null)).toBe(false);
  const sum = { ...key, answerValue: 0.1 + 0.2, tolerancePercent: 0 };
  expect(isRight(sum, "0.3")).toBe(true);
  // A very small answer is not the same as nothing.
  const small = { ...key, answerValue: 4.7e-12 };
  expect(isRight(small, "4.7e-12")).toBe(true);
  expect(isRight(small, "4.75x10^-12")).toBe(true);
  for (const wrong of ["0", "5e-12", "4.7e-10"])
    expect(isRight(small, wrong), wrong).toBe(false);
  expect(isRight({ ...key, answerValue: 0 }, "0.0")).toBe(true);
});

it("marks a number that was typed with its unit", () => {
  const farads = { ...key, answerValue: 211.44, unit: "µF" };
  expect(isRight(farads, "211.44 µF")).toBe(true);
  expect(isRight(farads, "২১১.৪৪")).toBe(true);
  expect(isRight(farads, "300 µF")).toBe(false);
  expect(isRight(farads, "0.21144 mF")).toBe(false);
  expect(isRight(farads, "211.44 mF")).toBe(false);
  expect(notANumber("µF")).toContain("only the number, in µF");
  expect(notANumber(null)).not.toContain("null");
});

it("marks a choice, and leaves a written answer to the student", () => {
  const choice = { ...key, kind: "choice" as const, answerIndex: 0 };
  expect(isRight(choice, "0")).toBe(true);
  expect(isRight(choice, "1")).toBe(false);
  expect(isRight(choice, null)).toBe(false);
  expect(isRight({ ...key, kind: "written" }, "anything")).toBeNull();
});

it("adds up marks, and counts what is still to be marked", () => {
  expect(
    total([
      { got: 1.5, outOf: 4 },
      { got: 0, outOf: 1 },
      { got: null, outOf: 6 },
    ]),
  ).toEqual({ got: 1.5, outOf: 11, left: 1 });
});

it("says where a question was asked, and leaves empty filters out", () => {
  expect(
    askedWhere({
      papers: [
        { year: 2019, exam: "final", part: "6(b)" },
        { year: 2022, exam: "ct", part: "" },
      ],
      askedIn: [2017, 2019, 2022],
    }),
  ).toEqual(["Class test 2022", "Final 2019, 6(b)", "2017"]);
  const papers = [
    { year: 2022, exam: "ct" as const, part: "CT 1" },
    { year: 2022, exam: "final" as const, part: "" },
  ];
  expect(askedWhere({ papers, askedIn: [2022, 2024] })).toEqual([
    "2024",
    "Final 2022",
    "Class test 2022, CT 1",
  ]);
  expect(questionsHref({ course: "EEE 2297", topic: undefined, n: 2 })).toBe(
    "/dashboard/questions?course=EEE+2297&n=2",
  );
  expect(manageHref({ question: "q1" })).toBe(
    "/dashboard/admin/questions?question=q1",
  );
});

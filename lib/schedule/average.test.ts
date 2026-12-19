import { describe, expect, it } from "vitest";

import {
  computeCourseAverage,
  formatAverageCents,
  formatScoreCents,
  numericStringToCents,
  parseScoreToCents,
  roundedScoreCentsToNumeric,
} from "./average";
import type { PrivateResultView } from "./types";

function score(classTestId: string, value: number): PrivateResultView {
  return { classTestId, state: "score", scoreCents: value, version: 1 };
}

function absent(classTestId: string): PrivateResultView {
  return { classTestId, state: "absent", scoreCents: null, version: 1 };
}

describe("parseScoreToCents (AC-5)", () => {
  it("accepts the full range with up to two decimals", () => {
    expect(parseScoreToCents("0")).toBe(0);
    expect(parseScoreToCents("20")).toBe(2000);
    expect(parseScoreToCents("18.5")).toBe(1850);
    expect(parseScoreToCents("18.50")).toBe(1850);
    expect(parseScoreToCents("0.01")).toBe(1);
    expect(parseScoreToCents("  15.25  ")).toBe(1525);
  });

  it("rejects a score over 20, three decimals, negatives, blanks, and text", () => {
    expect(parseScoreToCents("20.01")).toBeNull();
    expect(parseScoreToCents("1.234")).toBeNull();
    expect(parseScoreToCents("-1")).toBeNull();
    expect(parseScoreToCents("")).toBeNull();
    expect(parseScoreToCents("fifteen")).toBeNull();
    expect(parseScoreToCents("1,5")).toBeNull();
  });
});

describe("score formatting", () => {
  it("shows whole scores without decimals and keeps real ones", () => {
    expect(formatScoreCents(1850)).toBe("18.5");
    expect(formatScoreCents(2000)).toBe("20");
    expect(formatScoreCents(1)).toBe("0.01");
  });

  it("always shows two decimals for a displayed average", () => {
    expect(formatAverageCents(1125)).toBe("11.25");
    expect(formatAverageCents(2000)).toBe("20.00");
    expect(formatAverageCents(167)).toBe("1.67");
  });

  it("turns a stored numeric string into cents and back", () => {
    expect(numericStringToCents("18.50")).toBe(1850);
    expect(numericStringToCents("0.07")).toBe(7);
    expect(numericStringToCents(null)).toBeNull();
    expect(roundedScoreCentsToNumeric(1850)).toBe("18.50");
  });
});

describe("computeCourseAverage (AC-5)", () => {
  it("reports no average when a course has no active test", () => {
    expect(computeCourseAverage([], [])).toEqual({
      status: "none",
      displayAverage: null,
      counted: 0,
      recordedCount: 0,
      activeCount: 0,
      neededForProvisional: 3,
    });
  });

  it("stays incomplete until every remaining test has a result", () => {
    const summary = computeCourseAverage(["t1", "t2"], [score("t1", 1500)]);
    expect(summary.status).toBe("incomplete");
    expect(summary.displayAverage).toBeNull();
    expect(summary.recordedCount).toBe(1);
  });

  it("averages all remaining tests when fewer than three are active", () => {
    const summary = computeCourseAverage(
      ["t1", "t2"],
      [score("t1", 1500), absent("t2")],
    );
    expect(summary.status).toBe("final");
    expect(summary.displayAverage).toBe("7.50");
    expect(summary.counted).toBe(2);
  });

  it("waits for three results before showing a provisional best three", () => {
    const summary = computeCourseAverage(
      ["t1", "t2", "t3", "t4"],
      [score("t1", 1850), absent("t2")],
    );
    expect(summary.status).toBe("not_enough");
    expect(summary.displayAverage).toBeNull();
  });

  it("shows the best three as provisional while tests are outstanding", () => {
    const summary = computeCourseAverage(
      ["t1", "t2", "t3", "t4"],
      [score("t1", 1850), absent("t2"), score("t3", 1525)],
    );
    expect(summary.status).toBe("provisional");
    expect(summary.displayAverage).toBe("11.25");
    expect(summary.counted).toBe(3);
    expect(summary.recordedCount).toBe(3);
    expect(summary.activeCount).toBe(4);
  });

  it("drops the weakest result once a fourth score arrives", () => {
    const summary = computeCourseAverage(
      ["t1", "t2", "t3", "t4"],
      [score("t1", 1850), absent("t2"), score("t3", 1525), score("t4", 1900)],
    );
    expect(summary.status).toBe("final");
    expect(summary.displayAverage).toBe("17.58");
    expect(summary.counted).toBe(3);
  });

  it("counts an absence as zero and leaves a missing result unknown", () => {
    const summary = computeCourseAverage(
      ["t1", "t2", "t3"],
      [score("t1", 2000), absent("t2"), score("t3", 2000)],
    );
    expect(summary.status).toBe("final");
    expect(summary.displayAverage).toBe("13.33");

    const missing = computeCourseAverage(
      ["t1", "t2", "t3"],
      [score("t1", 2000), absent("t2")],
    );
    expect(missing.status).toBe("not_enough");
  });

  it("ignores results for tests that are not active", () => {
    const summary = computeCourseAverage(
      ["t1", "t2"],
      [score("t1", 1000), score("t2", 1000), score("cancelled", 2000)],
    );
    expect(summary.displayAverage).toBe("10.00");
    expect(summary.recordedCount).toBe(2);
  });
});

it("accepts semester marks beyond the class test maximum without changing the class test limit", () => {
  expect(parseScoreToCents("152.25", 9999.99)).toBe(15225);
  expect(parseScoreToCents("152.25")).toBeNull();
  expect(parseScoreToCents("-1", 9999.99)).toBeNull();
  expect(parseScoreToCents("99.999", 9999.99)).toBeNull();
});

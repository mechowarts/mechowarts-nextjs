import type { PrivateResultView } from "./types";

export interface AverageSummary {
  status: "none" | "not_enough" | "incomplete" | "provisional" | "final";
  displayAverage: string | null;
  counted: number;
  recordedCount: number;
  activeCount: number;
  neededForProvisional: number;
}

export function formatScoreCents(cents: number) {
  const value = cents / 100;
  return Number.isInteger(value)
    ? String(value)
    : String(Number(value.toFixed(2)));
}

export function formatAverageCents(cents: number) {
  return (cents / 100).toFixed(2);
}

export function parseScoreToCents(raw: string, maximum = 20): number | null {
  const trimmed = raw.trim();
  if (!/^(?:0|[1-9][0-9]{0,3})(?:\.[0-9]{1,2})?$/.test(trimmed)) {
    return null;
  }
  const [whole, fraction = ""] = trimmed.split(".");
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  if (cents < 0 || cents > maximum * 100) return null;
  return cents;
}

export function numericStringToCents(value: string | null) {
  if (value === null) return null;
  const parsed = Number(value);
  if (Number.isNaN(parsed)) return null;
  return Math.round(parsed * 100);
}

export function roundedScoreCentsToNumeric(cents: number) {
  return (cents / 100).toFixed(2);
}

export function computeCourseAverage(
  activeTestIds: string[],
  results: PrivateResultView[],
): AverageSummary {
  const activeSet = new Set(activeTestIds);
  const activeResults = results.filter((r) => activeSet.has(r.classTestId));
  const activeCount = activeTestIds.length;
  const recordedCount = activeResults.length;
  const values = activeResults.map((r) =>
    r.state === "absent" ? 0 : (r.scoreCents ?? 0),
  );

  if (activeCount === 0) {
    return {
      status: "none",
      displayAverage: null,
      counted: 0,
      recordedCount,
      activeCount,
      neededForProvisional: 3,
    };
  }

  if (activeCount < 3) {
    if (recordedCount === activeCount) {
      const total = values.reduce((sum, value) => sum + value, 0);
      const roundedCents = Math.round(total / activeCount);
      return {
        status: "final",
        displayAverage: formatAverageCents(roundedCents),
        counted: activeCount,
        recordedCount,
        activeCount,
        neededForProvisional: 3,
      };
    }
    return {
      status: "incomplete",
      displayAverage: null,
      counted: 0,
      recordedCount,
      activeCount,
      neededForProvisional: 3,
    };
  }

  if (recordedCount < 3) {
    return {
      status: "not_enough",
      displayAverage: null,
      counted: 0,
      recordedCount,
      activeCount,
      neededForProvisional: 3,
    };
  }

  const sorted = [...values].sort((a, b) => b - a);
  const bestThree = sorted.slice(0, 3);
  const total = bestThree.reduce((sum, value) => sum + value, 0);
  const roundedCents = Math.round(total / 3);
  const isFinal = recordedCount === activeCount;
  return {
    status: isFinal ? "final" : "provisional",
    displayAverage: formatAverageCents(roundedCents),
    counted: 3,
    recordedCount,
    activeCount,
    neededForProvisional: 3,
  };
}

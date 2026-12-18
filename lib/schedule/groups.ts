import type { LabGroup } from "./types";

export const labLabels = {
  pending: "Group unconfirmed",
  first: "Rolls 01–30",
  second: "Rolls 31–60",
};

export function groupsOverlap(a?: LabGroup | null, b?: LabGroup | null) {
  return !a || !b || a === "pending" || b === "pending" || a === b;
}

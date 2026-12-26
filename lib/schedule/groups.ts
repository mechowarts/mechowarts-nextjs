import type { LabGroup, CourseView } from "./types";

export const labLabels = {
  pending: "Group unconfirmed",
  first: "1st 30",
  second: "2nd 30",
};

/** The half of its series a roll is in. The first half is rolls 1 to 30. */
export const groupOf = (roll: string) =>
  Number(roll.slice(-3)) <= 30 ? "first" : "second";

export function groupsOverlap(a?: LabGroup | null, b?: LabGroup | null) {
  return !a || !b || a === "pending" || b === "pending" || a === b;
}

export function alternatingLab(course?: Pick<CourseView, "type" | "credits">) {
  return course?.type === "lab" && Number(course.credits) === 0.75;
}
// The stored group attends even teaching weeks. A full vacation does not advance the rotation.
export function groupForWeek(
  group: LabGroup | null | undefined,
  ordinal: number,
) {
  if (ordinal % 2 === 0 || !group || group === "pending") return group;
  return group === "first" ? "second" : "first";
}

export function splitLab(course?: Pick<CourseView, "type" | "credits">) {
  return course?.type === "lab" && Number(course.credits) === 1.5;
}

export function scheduledGroup(
  course:
    Pick<CourseView, "type" | "credits" | "labSwitchAfterWeek"> | undefined,
  group: LabGroup | null | undefined,
  ordinal: number,
) {
  if (alternatingLab(course)) return groupForWeek(group, ordinal);
  return splitLab(course) &&
    course?.labSwitchAfterWeek &&
    ordinal > course.labSwitchAfterWeek
    ? groupForWeek(group, 1)
    : group;
}

import { teachingWeekStarts } from "./calendar";
import { addDays, isDateString, isTimeString, weekStartFor } from "./dates";
import { buildWeekEntries, holdsFinal } from "./routine";
import type { LabFinals, SemesterData } from "./types";

export const labGroups = ["first", "second"] as const;

export function labFinalOptions(data: SemesterData) {
  const weeks = teachingWeekStarts(data);
  // A lab that was moved can be in a week without other classes.
  const moved = data.calendarChanges.flatMap(({ targetDate }) =>
    targetDate ? [weekStartFor(targetDate)] : [],
  );
  const entries = [...new Set([...weeks, ...moved])].flatMap((week) =>
    buildWeekEntries(week, data, weeks).map((entry) => ({
      ...entry,
      /** 0 when it is not a teaching week. */
      week: weeks.indexOf(week) + 1,
    })),
  );
  const lastDay = entries
    .map((e) => e.date)
    .sort()
    .at(-1);
  const slots = entries
    .filter((e) => e.kind === "lab" && e.labGroup !== "pending")
    .sort(
      (a, b) => a.date.localeCompare(b.date) || a.firstPeriod - b.firstPeriod,
    );
  // A lab without a weekly class, such as Industrial Training, has no final.
  const labs = data.courses.filter((course) => course.type === "lab");
  const weekly = new Set(
    entries.filter((e) => e.kind === "lab").map((e) => e.courseId),
  );
  const rows = labs
    .filter((course) => weekly.has(course.id))
    .flatMap((course) =>
      labGroups.map((group) => ({
        course,
        group,
        choices: slots.filter(
          (e) =>
            e.courseId === course.id && (!e.labGroup || e.labGroup === group),
        ),
      })),
    );
  return {
    rows,
    leftOut: labs.filter((course) => !weekly.has(course.id)),
    earliestViva:
      lastDay && weeks.length === data.semester.targetTeachingWeeks
        ? addDays(lastDay, 1)
        : null,
  };
}

/** The class that each saved lab final is in, while there is one. */
export function plannedFinals(data: SemesterData) {
  const finals = data.semester.labFinals?.finals ?? [];
  if (!finals.length) return [];
  const { rows } = labFinalOptions(data);
  return finals.flatMap((final) => {
    const entry = rows
      .find((r) => r.course.id === final.courseId && r.group === final.group)
      ?.choices.find((e) => holdsFinal(e, final));
    return entry ? [{ ...final, entry }] : [];
  });
}

export function labFinalIssue(
  options: ReturnType<typeof labFinalOptions>,
  plan: LabFinals,
) {
  const { rows, earliestViva } = options;
  if (!Array.isArray(plan?.finals) || plan.finals.length > rows.length)
    return "Check the selected labs.";
  const used = new Set<string>();
  for (const final of plan.finals) {
    const row = rows.find(
      (r) => r.course.id === final?.courseId && r.group === final?.group,
    );
    if (!row || !row.choices.some((e) => holdsFinal(e, final)))
      return "A selected lab slot is unavailable. Choose another week.";
    const key = final.courseId + "/" + final.group;
    if (used.has(key)) return "Choose one final per lab and group.";
    used.add(key);
  }
  const viva = plan.viva;
  if (viva === null) return null;
  if (!rows.length || used.size !== rows.length)
    return "Choose a final for both groups in every lab before scheduling the viva.";
  if (
    !earliestViva ||
    typeof viva?.date !== "string" ||
    !isDateString(viva.date) ||
    viva.date < earliestViva
  )
    return "Choose a viva date after all classes and lab finals.";
  if (
    labGroups.some(
      (g) =>
        typeof viva[g] !== "string" ||
        viva[g].length !== 5 ||
        !isTimeString(viva[g]),
    )
  )
    return "Set a start time for each group.";
  if (
    typeof viva.room !== "string" ||
    !viva.room.trim() ||
    viva.room.trim().length > 80
  )
    return "Enter a viva room (up to 80 characters).";
  return null;
}

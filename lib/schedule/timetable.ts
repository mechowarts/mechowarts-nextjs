import {
  alternatingLab,
  splitLab,
  scheduledGroup,
  groupsOverlap,
} from "./groups";
import { periodRangesOverlap } from "./dates";
import type { SemesterData, WeeklyMeetingView, CourseView } from "./types";

export const LAB_STARTS = [1, 4, 7];
export const LAB_PERIODS = 3;
/** What a theory has each week, however its classes are put together. */
const THEORY_PERIODS = 3;

export function validLabSlot(firstPeriod: number, periodCount: number) {
  return LAB_STARTS.includes(firstPeriod) && periodCount === LAB_PERIODS;
}

type WeeklyCourse = Pick<CourseView, "id" | "type" | "credits">;

export function remainingLabGroup(
  course: WeeklyCourse,
  slots: WeeklyMeetingView[],
) {
  if (!splitLab(course) || slots.length !== 1) return null;
  const group = slots[0].labGroup;
  return group === "first" ? "second" : group === "second" ? "first" : null;
}

export function weeklySlotAvailable(
  course: WeeklyCourse,
  meetings: WeeklyMeetingView[],
) {
  const slots = meetings.filter((m) => m.courseId === course.id);
  if (splitLab(course))
    return !slots.length || !!remainingLabGroup(course, slots);
  return slots.length < weeklyLimit(course);
}

/** Its first class has no group, so nobody knows which half needs the second. */
export function waitsForGroup(
  course: WeeklyCourse,
  meetings: WeeklyMeetingView[],
) {
  const slots = meetings.filter((m) => m.courseId === course.id);
  return (
    splitLab(course) && slots.length === 1 && slots[0].labGroup === "pending"
  );
}

/** The labs one half can have while the other half has this one. */
export function labsBeside(meeting: WeeklyMeetingView, data: SemesterData) {
  const labGroup =
    meeting.labGroup === "first"
      ? ("second" as const)
      : meeting.labGroup === "second"
        ? ("first" as const)
        : null;
  if (!labGroup) return null;
  const { courses, weeklyMeetings: meetings, semester } = data;
  const byId = new Map(courses.map((c) => [c.id, c]));
  const labs = courses.filter((course) => {
    if (course.type !== "lab" || !weeklySlotAvailable(course, meetings))
      return false;
    const needed = remainingLabGroup(
      course,
      meetings.filter((m) => m.courseId === course.id),
    );
    if (needed && needed !== labGroup) return false;
    const here = { ...meeting, id: "", courseId: course.id, labGroup };
    return !meetings.some((other) =>
      meetingsConflict(here, other, byId, semester.targetTeachingWeeks),
    );
  });
  return labs.length ? { labGroup, labs } : null;
}

function weeklyLimit(course: Pick<CourseView, "type" | "credits">) {
  if (course.type === "theory") return THEORY_PERIODS;
  if (alternatingLab(course)) return 1;
  return Infinity;
}

export function meetingsConflict(
  a: WeeklyMeetingView,
  b: WeeklyMeetingView,
  courses: Map<string, CourseView>,
  weeks: number,
) {
  if (
    a.day !== b.day ||
    !periodRangesOverlap(
      a.firstPeriod,
      a.periodCount,
      b.firstPeriod,
      b.periodCount,
    )
  )
    return false;
  if (a.courseId === b.courseId && splitLab(courses.get(a.courseId)))
    return true;
  for (let week = 1; week <= weeks; week++) {
    if (
      groupsOverlap(
        scheduledGroup(courses.get(a.courseId), a.labGroup, week),
        scheduledGroup(courses.get(b.courseId), b.labGroup, week),
      )
    )
      return true;
  }
  return false;
}

/** The courses that miss something on the timetable, and what. */
export function timetableGaps(data: SemesterData) {
  const issues: string[] = [];
  for (const course of data.courses) {
    const slots = data.weeklyMeetings.filter((m) => m.courseId === course.id);
    if (
      course.type === "lab" &&
      slots.some((m) => !validLabSlot(m.firstPeriod, m.periodCount))
    )
      issues.push(course.code + " (three periods starting at P1, P4 or P7)");
    const count = slots.length;
    // A double and a single class are the same three periods as three singles.
    const periods = slots.reduce((sum, m) => sum + m.periodCount, 0);
    if (course.type === "theory" && periods < THEORY_PERIODS)
      issues.push(
        course.code + " (" + periods + "/" + THEORY_PERIODS + " periods)",
      );
    if (
      alternatingLab(course) &&
      (count !== 1 || !["first", "second"].includes(slots[0].labGroup ?? ""))
    )
      issues.push(
        course.code + " (one alternating slot with a starting group)",
      );
    if (
      splitLab(course) &&
      !(count === 1 && slots[0].labGroup == null) &&
      (count !== 2 ||
        !slots.some((m) => m.labGroup === "first") ||
        !slots.some((m) => m.labGroup === "second") ||
        !course.labSwitchAfterWeek ||
        course.labSwitchAfterWeek < 1 ||
        course.labSwitchAfterWeek >= data.semester.targetTeachingWeeks)
    )
      issues.push(
        course.code +
          " (one slot for all rolls, or one for each half and a swap week)",
      );
  }
  return issues;
}

export function timetableIssue(data: SemesterData) {
  if (!data.weeklyMeetings.length)
    return "Add classes or labs before publishing the timetable.";
  const issues = timetableGaps(data);
  if (issues.length)
    return "Complete the timetable before publishing. " + issues.join(", ");
  const courses = new Map(data.courses.map((c) => [c.id, c]));
  if (
    data.weeklyMeetings.some((a, i, all) =>
      all
        .slice(i + 1)
        .some((b) =>
          meetingsConflict(a, b, courses, data.semester.targetTeachingWeeks),
        ),
    )
  )
    return "Resolve overlapping classes and lab rotations before publishing.";
  return null;
}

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

function weeklyLimit(course: Pick<CourseView, "type" | "credits">) {
  if (course.type === "theory") return 3;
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

export function timetableIssue(data: SemesterData) {
  if (!data.weeklyMeetings.length)
    return "Add classes or labs before publishing the timetable.";
  const issues: string[] = [];
  for (const course of data.courses) {
    const slots = data.weeklyMeetings.filter((m) => m.courseId === course.id);
    if (
      course.type === "lab" &&
      slots.some((m) => !validLabSlot(m.firstPeriod, m.periodCount))
    )
      issues.push(course.code + " (three periods starting at P1, P4 or P7)");
    const count = slots.length;
    const limit = weeklyLimit(course);
    if (course.type === "theory" && count !== limit)
      issues.push(course.code + " (" + count + "/3 classes)");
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
          " (one slot for all rolls or one per group and a switch week)",
      );
  }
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

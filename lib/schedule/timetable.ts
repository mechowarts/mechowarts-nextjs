import {
  alternatingLab,
  splitLab,
  scheduledGroup,
  groupsOverlap,
} from "./groups";
import { periodRangesOverlap } from "./dates";
import type { SemesterData, WeeklyMeetingView, CourseView } from "./types";

export function weeklyLimit(course: Pick<CourseView, "type" | "credits">) {
  if (course.type === "theory") return 3;
  if (alternatingLab(course)) return 1;
  if (splitLab(course)) return 2;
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
      (count !== 2 ||
        !slots.some((m) => m.labGroup === "first") ||
        !slots.some((m) => m.labGroup === "second") ||
        !course.labSwitchAfterWeek ||
        course.labSwitchAfterWeek < 1 ||
        course.labSwitchAfterWeek >= data.semester.targetTeachingWeeks)
    )
      issues.push(course.code + " (one slot per group and a switch week)");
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

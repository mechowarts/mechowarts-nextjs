import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { classTestSlot, teachingWeekStarts } from "@/lib/schedule/calendar";
import {
  dayNameForDate,
  isSchoolDay,
  todayInDhaka,
} from "@/lib/schedule/dates";
import { buildWeekEntries } from "@/lib/schedule/routine";
import type {
  ClassTestView,
  FinalExamView,
  RoutineGridEntry,
  SemesterData,
} from "@/lib/schedule/types";

type Target =
  | RoutineGridEntry
  | ClassTestView
  | (Pick<FinalExamView, "examDate"> & { courseId?: string });

function calendarDate(data: SemesterData, entry: Target) {
  if ("examDate" in entry) return entry.examDate;
  if ("confirmedDate" in entry) {
    if (entry.confirmedDate) return entry.confirmedDate;
    if (!entry.plannedWeek) return null;
    return classTestSlot(
      data,
      teachingWeekStarts(data)[entry.plannedWeek - 1],
      entry.courseId,
      entry.plannedDay ?? null,
      entry.teacherAssignmentId,
    )?.date;
  }
  if (!entry.weeklyMeetingId) return entry.date;
  const today = todayInDhaka();
  let last: string | undefined;
  for (const week of teachingWeekStarts(data)) {
    const occurrence = buildWeekEntries(week, data).find(
      (item) => item.weeklyMeetingId === entry.weeklyMeetingId,
    );
    if (!occurrence) continue;
    if (occurrence.date >= today) return occurrence.date;
    last = occurrence.date;
  }
  return last;
}

export default function CalendarEntryLink({
  data,
  entry,
}: {
  data: SemesterData;
  entry: Target;
}) {
  // Without a day it was never in the calendar.
  if (
    "confirmedDate" in entry &&
    entry.state === "cancelled" &&
    !entry.confirmedDate
  )
    return null;
  const date = calendarDate(data, entry);
  const query = new URLSearchParams({
    series: data.semester.seriesCode,
    semester: data.semester.id,
    view: date ? "day" : "semester",

    week: date ?? data.semester.firstTeachingDate,
  });
  if (entry.courseId) query.set("course", entry.courseId);
  if (date && !isSchoolDay(dayNameForDate(date))) query.set("weekends", "1");
  return (
    <Link
      className="text-primary inline-flex w-fit items-center gap-1.5 py-1 text-sm font-medium underline underline-offset-4 max-lg:min-h-11"
      href={"/dashboard/schedule/class-routine?" + query}
    >
      <CalendarDays aria-hidden className="size-4" />
      View in Calendar
    </Link>
  );
}

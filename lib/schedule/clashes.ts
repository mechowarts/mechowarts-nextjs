import { formatDateLabel, timeToMinutes, weekStartFor } from "./dates";
import { listed, nameKey } from "./names";
import {
  buildWeekEntries,
  entryTimes,
  teachingWeekStarts,
  weeklyTemplateEntries,
} from "./routine";
import type { BusySlot, RoutineGridEntry, SemesterData } from "./types";

type Slot = Omit<BusySlot, "what">;

/** "Room 302", "R-302" and "302" are one room. */
const roomKey = (room: string | null) =>
  (room ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .replace(/^(room|r)(?=\d)/, "");

const sameTime = (a: Slot, b: Slot) =>
  (a.date && b.date ? a.date === b.date : a.day === b.day && !b.date) &&
  timeToMinutes(a.start) < timeToMinutes(b.end) &&
  timeToMinutes(b.start) < timeToMinutes(a.end);

/** Who and which room are needed twice, in words. */
function shared(slot: Slot, busy: BusySlot[]) {
  const teachers = new Set(slot.teachers.map(nameKey));
  const notes = busy
    .filter((other) => sameTime(slot, other))
    .flatMap(({ what, ...other }) => {
      const both = other.teachers.filter((name) => teachers.has(nameKey(name)));
      if (roomKey(slot.room) && roomKey(slot.room) === roomKey(other.room))
        both.push(other.room!);
      return both.length ? [`${what} has ${listed(both)} at this time.`] : [];
    });
  return [...new Set(notes)];
}

const busy = (entry: RoutineGridEntry): BusySlot => ({
  what: entry.courseCode,
  teachers: entry.teacherName.split(" / "),
  room: entry.room,
  day: entry.day,
  ...entryTimes(entry),
});

const entriesFor = (data: SemesterData, slot: Slot) =>
  slot.date
    ? buildWeekEntries(weekStartFor(slot.date), data).filter(
        ({ date }) => date === slot.date,
      )
    : weeklyTemplateEntries(data);

/** Other classes that need the same teacher or room as this one. */
export function classClashes(
  data: SemesterData,
  slot: Slot,
  /** The class itself, by the key of its entry or its weekly class. */
  itself?: string,
) {
  const own = entriesFor(data, slot).filter(
    (entry) => !itself || ![entry.key, entry.weeklyMeetingId].includes(itself),
  );
  return shared(slot, [...own.map(busy), ...(data.elsewhere ?? [])]);
}

/** The same for a class test, and which classes give way to it. */
export function testClashes(data: SemesterData, slot: Slot, courseId: string) {
  const away = entriesFor(data, slot).filter(
    (entry) =>
      entry.kind !== "test" &&
      entry.courseId !== courseId &&
      sameTime(slot, busy(entry)),
  );
  const codes = [...new Set(away.map(({ courseCode }) => courseCode))];
  return [
    ...codes.map((code) => code + " is left out that day, for this test."),
    ...shared(slot, data.elsewhere ?? []),
  ];
}

/** What else is on the day of a semester exam. Classes stay where they are. */
export function examClashes(data: SemesterData, slot: Slot & { date: string }) {
  const { date } = slot;
  const { targetTeachingWeeks: weeks, vacations } = data.semester;
  const week = teachingWeekStarts(data).indexOf(weekStartFor(date)) + 1;
  const during = entriesFor(data, slot).filter(
    (entry) => entry.kind !== "test" && sameTime(slot, busy(entry)),
  );
  const codes = [...new Set(during.map(({ courseCode }) => courseCode))];
  const vacation = vacations?.find((v) => v.start <= date && date <= v.end);
  return [
    week > 0 &&
      `Classes are not over yet. This day is in week ${week} of ${weeks}.`,
    codes.length > 0 &&
      `${listed(codes)} ${codes.length === 1 ? "has a class" : "have classes"} at this time.`,
    vacation && `This day is in the vacation “${vacation.name}”.`,
    ...shared(slot, data.elsewhere ?? []),
  ].filter((note) => typeof note === "string");
}

/** Tests, exams and one-time classes in a range. A vacation leaves them there. */
export function plannedBetween(data: SemesterData, start: string, end: string) {
  const code = (id: string | null) =>
    data.courses.find((course) => course.id === id)?.code ?? "a course";
  const { labFinals } = data.semester;
  // A slot is the key of a class. A weekly one ends with its day.
  const dayOf = (slot: string) =>
    data.calendarChanges.find(({ id }) => slot === "change:" + id)
      ?.targetDate ?? slot.slice(-10);
  const notes = [
    ...data.classTests.map((test) => ({
      date: test.state === "confirmed" ? test.confirmedDate : null,
      what: `${code(test.courseId)} CT ${test.slotNumber}`,
    })),
    ...data.calendarChanges.map((change) => ({
      date: change.action === "add" ? change.targetDate : null,
      what:
        (change.replacesMeetingId ? "the changed" : "the extra") +
        " class of " +
        code(change.courseId),
    })),
    ...data.finalExams.map((exam) => ({
      date: exam.examDate,
      what: "the semester exam of " + code(exam.courseId),
    })),
    ...(labFinals?.finals ?? []).map((final) => ({
      date: dayOf(final.slot),
      what: "the lab final of " + code(final.courseId),
    })),
    { date: labFinals?.viva?.date, what: "the lab viva" },
  ]
    .flatMap(({ date, what }) =>
      date && start <= date && date <= end ? [{ date, what }] : [],
    )
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(({ date, what }) => `${what} on ${formatDateLabel(date)}`);
  // Both halves can have their lab final on one day.
  return [...new Set(notes)];
}

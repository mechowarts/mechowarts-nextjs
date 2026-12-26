import { formatDateLabel, timeToMinutes, weekStartFor } from "./dates";
import { listed, nameKey } from "./names";
import { buildWeekEntries, entryTimes, weeklyTemplateEntries } from "./routine";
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

/** Tests, exams and one-time classes in a range. A vacation leaves them there. */
export function plannedBetween(data: SemesterData, start: string, end: string) {
  const code = (id: string | null) =>
    data.courses.find((course) => course.id === id)?.code ?? "a course";
  const { labFinals } = data.semester;
  return [
    ...data.classTests.map((test) => ({
      date: test.state === "confirmed" ? test.confirmedDate : null,
      what: `${code(test.courseId)} CT ${test.slotNumber}`,
    })),
    ...data.calendarChanges.map((change) => ({
      date: change.action === "add" ? change.targetDate : null,
      what: "the extra class of " + code(change.courseId),
    })),
    ...data.finalExams.map((exam) => ({
      date: exam.examDate,
      what: "the exam of " + code(exam.courseId),
    })),
    ...(labFinals?.finals ?? []).map((final) => ({
      // A slot is the key of a class, which ends with its day.
      date: final.slot.slice(-10),
      what: "the lab final of " + code(final.courseId),
    })),
    { date: labFinals?.viva?.date, what: "the lab viva" },
  ]
    .flatMap(({ date, what }) =>
      date && start <= date && date <= end ? [{ date, what }] : [],
    )
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(({ date, what }) => `${what} on ${formatDateLabel(date)}`);
}

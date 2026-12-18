import "server-only";

import { and, asc, desc, eq, inArray } from "drizzle-orm";

import { getScheduleDb } from "@/db";
import {
  calendarChanges,
  classTests,
  courses,
  finalExams,
  privateResults,
  semesters,
  series,
  teacherAssignments,
  weeklyMeetings,
} from "@/db/schema";

import { numericStringToCents } from "./average";
import { normalizeTime } from "./dates";
import type {
  CalendarChangeAction,
  ClassTestState,
  CourseType,
  SemesterData,
  SemesterOption,
  SemesterState,
  SeriesOption,
} from "./types";
import { seriesLabel } from "./config";

function toIso(value: Date | null) {
  return value ? value.toISOString() : null;
}

function mapSemester(row: typeof semesters.$inferSelect): SemesterOption {
  return {
    id: row.id,
    seriesCode: row.seriesCode,
    level: row.level,
    academicSession: row.academicSession,
    firstTeachingDate: row.firstTeachingDate,
    vacations: row.vacations,
    targetTeachingWeeks: row.targetTeachingWeeks,
    state: row.state as SemesterState,
    routinePublishedAt: toIso(row.routinePublishedAt),
    testsPublishedAt: toIso(row.testsPublishedAt),
    finalsPublishedAt: toIso(row.finalsPublishedAt),
    version: row.version,
  };
}

export async function getSemesterRows(seriesCode: string) {
  const db = getScheduleDb();
  return db
    .select()
    .from(semesters)
    .where(eq(semesters.seriesCode, seriesCode));
}

export async function getSemesterOptions(
  seriesCode: string,
  includeDrafts: boolean,
): Promise<SemesterOption[]> {
  const rows = await getSemesterRows(seriesCode);
  const rank: Record<SemesterState, number> = {
    active: 0,
    draft: 1,
    archived: 2,
  };
  return rows
    .filter((row) => includeDrafts || row.state !== "draft")
    .map(mapSemester)
    .sort((a, b) => {
      const byState = rank[a.state] - rank[b.state];
      if (byState !== 0) return byState;
      return b.firstTeachingDate.localeCompare(a.firstTeachingDate);
    });
}

export async function loadSemesterData(
  semester: SemesterOption,
  resultsUserId: string | null,
  routineOnly = false,
): Promise<SemesterData> {
  const db = getScheduleDb();
  const semesterId = semester.id;
  const courseRows = await db
    .select()
    .from(courses)
    .where(eq(courses.semesterId, semesterId))
    .orderBy(asc(courses.code));
  const courseIds = courseRows.map((row) => row.id);
  const [teacherRows, meetingRows, changeRows, testRows, finalRows] =
    await Promise.all([
      courseIds.length > 0
        ? db
            .select()
            .from(teacherAssignments)
            .where(inArray(teacherAssignments.courseId, courseIds))
            .orderBy(asc(teacherAssignments.teacherName))
        : [],

      courseIds.length > 0
        ? db
            .select()
            .from(weeklyMeetings)
            .where(inArray(weeklyMeetings.courseId, courseIds))
        : [],
      db
        .select()
        .from(calendarChanges)
        .where(eq(calendarChanges.semesterId, semesterId))
        .orderBy(desc(calendarChanges.createdAt)),

      courseIds.length > 0
        ? db
            .select()
            .from(classTests)
            .where(inArray(classTests.courseId, courseIds))
            .orderBy(asc(classTests.slotNumber))
        : [],

      !routineOnly && courseIds.length > 0
        ? db
            .select()
            .from(finalExams)
            .where(inArray(finalExams.courseId, courseIds))
            .orderBy(asc(finalExams.examDate))
        : [],
    ]);
  const testIds = testRows.map((row) => row.id);
  const resultRows =
    resultsUserId && testIds.length > 0
      ? await db
          .select()
          .from(privateResults)
          .where(
            and(
              eq(privateResults.clerkUserId, resultsUserId),
              inArray(privateResults.classTestId, testIds),
            ),
          )
      : [];

  const courseViews = courseRows.map((course) => ({
    id: course.id,
    code: course.code,
    title: course.title,
    type: course.type as CourseType,
    credits: course.credits,
    contact: course.contact,
    syllabus: routineOnly ? undefined : course.syllabus,
    teachers: teacherRows
      .filter((teacher) => teacher.courseId === course.id)
      .map((teacher) => ({
        id: teacher.id,
        courseId: teacher.courseId,
        teacherName: teacher.teacherName,
      })),
  }));

  return {
    semester,
    courses: courseViews,
    weeklyMeetings: meetingRows.map((row) => ({
      secondTeacherAssignmentId: row.secondTeacherAssignmentId,
      switchWeek: row.switchWeek,
      id: row.id,
      courseId: row.courseId,
      teacherAssignmentId: row.teacherAssignmentId,
      labGroup: row.labGroup,
      day: row.day,
      firstPeriod: row.firstPeriod,
      periodCount: row.periodCount,
      room: row.room,
    })),
    calendarChanges: changeRows.map((row) => ({
      id: row.id,
      targetDate: row.targetDate,
      weekStartDate: row.weekStartDate,
      action: row.action as CalendarChangeAction,
      weeklyMeetingId: row.weeklyMeetingId,
      courseId: row.courseId,
      teacherAssignmentId: row.teacherAssignmentId,
      labGroup: row.labGroup,
      day: row.day,
      firstPeriod: row.firstPeriod,
      periodCount: row.periodCount,
      room: row.room,
    })),
    classTests: testRows.map((row) => ({
      id: row.id,
      courseId: row.courseId,
      teacherAssignmentId: row.teacherAssignmentId,
      slotNumber: row.slotNumber,
      plannedDay: row.plannedDay,
      plannedWeek: row.plannedWeek,
      confirmedDate: row.confirmedDate,
      periodStart: row.periodStart,
      periodCount: row.periodCount,
      customStartTime: normalizeTime(row.customStartTime),
      customEndTime: normalizeTime(row.customEndTime),
      room: row.room,
      topics: row.topics,
      state: row.state as ClassTestState,
      cancellationNotice: row.cancellationNotice,
      version: row.version,
    })),
    finalExams: finalRows.map((row) => ({
      id: row.id,
      courseId: row.courseId,
      examDate: row.examDate,
      startTime: normalizeTime(row.startTime) ?? "00:00",
      endTime: normalizeTime(row.endTime) ?? "00:00",
      room: row.room,
      syllabus: row.syllabus,
      version: row.version,
    })),
    results: resultRows.map((row) => ({
      classTestId: row.classTestId,
      state: row.state === "absent" ? "absent" : "score",
      scoreCents:
        row.state === "absent" ? null : numericStringToCents(row.score),
      version: row.version,
    })),
  };
}

export async function listSeriesOptions(): Promise<SeriesOption[]> {
  const db = getScheduleDb();
  const rows = await db.select().from(series).orderBy(asc(series.code));
  return rows.map((row) => ({ code: row.code, label: seriesLabel(row.code) }));
}

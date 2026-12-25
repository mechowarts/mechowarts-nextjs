"use server";

import { labFinalIssue, labFinalOptions } from "./lab-finals";
import { classTestIssue, hasTestSlot, TESTS_PER_TEACHER } from "./class-tests";
import { splitSyllabus } from "./syllabus";
import { statuses, type TopicStudyStatus, type TopicStatus } from "./topics";
import { and, asc, desc, eq, inArray, or, sql } from "drizzle-orm";

import { getScheduleDb } from "@/db";
import {
  topicProgress,
  calendarChanges,
  classTests,
  courses,
  curriculum,
  teachers,
  finalExams,
  privateResults,
  privateFinalResults,
  semesters,
  series,
  studentRoles,
  teacherAssignments,
  weeklyMeetings,
  courseBooks,
  lectureSlides,
  privateSlideProgress,
  privateTopicProgress,
} from "@/db/schema";
import { rollPattern } from "@/lib/roll-credentials";
import { approvedRoll, verifiedClerkStudent } from "@/lib/student-directory";
import { notifySchedulePublished } from "@/lib/notifications/events";
import { earnTopicXp } from "@/lib/xp/data";

import {
  canEditContent,
  getScheduleAccess,
  type ScheduleAccess,
} from "./access";
import { parseScoreToCents, roundedScoreCentsToNumeric } from "./average";
import { seriesLabel } from "./config";
import {
  addDays,
  classTestTimeRange,
  DAY_OFFSETS,
  dayNameForDate,
  isDateString,
  isSchoolDay,
  isTimeString,
  normalizeTime,
  periodRangesOverlap,
  timeToMinutes,
  timeRangesOverlap,
  utcMilliseconds,
  validatePeriodSpan,
  weekStartFor,
} from "./dates";
import { groupsOverlap, splitLab } from "./groups";
import {
  validLabSlot,
  timetableIssue,
  weeklySlotAvailable,
  remainingLabGroup,
  meetingsConflict,
} from "./timetable";
import { buildRoutineBaseEntries } from "./routine";
import { canonicalDriveUrl, parseDriveLink } from "./drive";
import type {
  ActionResult,
  CalendarChangeAction,
  ClassTestState,
  CourseType,
  LabGroup,
  LabFinals,
  RoleAssignment,
  ScheduleDayName,
  SemesterData,
  SemesterState,
  StudyStatus,
} from "./types";

class ActionError extends Error {
  stale: boolean;
  constructor(message: string, stale = false) {
    super(message);
    this.stale = stale;
  }
}

function errorCode(error: unknown): string | undefined {
  if (!error || typeof error !== "object") return undefined;
  const record = error as { code?: unknown; cause?: unknown };
  if (typeof record.code === "string") return record.code;
  return errorCode(record.cause);
}

async function runAction<T>(
  fn: (access: ScheduleAccess) => Promise<T>,
): Promise<ActionResult<T>> {
  try {
    const access = await getScheduleAccess();
    if (!access) {
      return {
        ok: false,
        error: "You need to sign in with a verified RUET student account.",
      };
    }
    const data = await fn(access);
    return { ok: true, data };
  } catch (error) {
    if (error instanceof ActionError) {
      return { ok: false, error: error.message, stale: error.stale };
    }
    if (errorCode(error) === "23505") {
      return {
        ok: false,
        error:
          "That value is already in use. Check for duplicates and try again.",
      };
    }
    console.error(
      "Schedule action failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return {
      ok: false,
      error: "We could not save your change right now. Please try again.",
    };
  }
}

function requireAdmin(access: ScheduleAccess) {
  if (!access.isAdmin) {
    throw new ActionError("Only the schedule administrator can do that.");
  }
}

function requireEditor(access: ScheduleAccess, seriesCode: string) {
  if (!access.isAdmin && !access.editableSeries.includes(seriesCode)) {
    throw new ActionError(
      "You can only change schedules for your assigned series.",
    );
  }
}

// Content managers can change slides, books and topic progress, nothing else.
function requireContentEditor(access: ScheduleAccess, seriesCode: string) {
  if (!canEditContent(access, seriesCode)) {
    throw new ActionError(
      "You can only change course content for your assigned series.",
    );
  }
}

type ScheduleDb = ReturnType<typeof getScheduleDb>;
type ScheduleTx = Parameters<Parameters<ScheduleDb["transaction"]>[0]>[0];

async function lockSeries(tx: ScheduleTx, seriesCode: string) {
  await tx.execute(
    sql`select pg_advisory_xact_lock(hashtext(${`schedule-series:${seriesCode}`}))`,
  );
}

async function getSemesterForEdit(
  tx: ScheduleTx,
  semesterId: string,
  seriesCode: string,
  expectedVersion: number,
) {
  const [semester] = await tx
    .select()
    .from(semesters)
    .where(
      and(eq(semesters.id, semesterId), eq(semesters.seriesCode, seriesCode)),
    )
    .limit(1);
  if (!semester) {
    throw new ActionError("That semester was not found for this series.");
  }
  if (semester.state === "archived") {
    throw new ActionError("Archived semesters are read only.");
  }
  if (semester.version !== expectedVersion) {
    throw new ActionError(
      "This schedule was changed by someone else. Reload the page to see the latest version before saving again.",
      true,
    );
  }
  return semester;
}

async function bumpSemesterVersion(tx: ScheduleTx, semesterId: string) {
  await tx
    .update(semesters)
    .set({
      version: sql`${semesters.version} + 1`,
      updatedAt: new Date(),
    })
    .where(eq(semesters.id, semesterId));
}

function requireText(value: unknown, label: string, maxLength: number) {
  if (typeof value !== "string") {
    throw new ActionError(`${label} is required.`);
  }
  const trimmed = value.trim();
  if (!trimmed) throw new ActionError(`${label} is required.`);
  if (trimmed.length > maxLength) {
    throw new ActionError(`${label} must be ${maxLength} characters or fewer.`);
  }
  return trimmed;
}

function optionalText(value: unknown, maxLength: number) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, maxLength);
}

function requireInteger(
  value: unknown,
  label: string,
  min: number,
  max: number,
) {
  if (typeof value !== "number" || !Number.isInteger(value)) {
    throw new ActionError(`${label} must be a whole number.`);
  }
  if (value < min || value > max) {
    throw new ActionError(`${label} must be between ${min} and ${max}.`);
  }
  return value;
}

async function loadSemesterDataFromTx(
  tx: ScheduleTx,
  semesterId: string,
): Promise<SemesterData> {
  const [semesterRow] = await tx
    .select()
    .from(semesters)
    .where(eq(semesters.id, semesterId))
    .limit(1);
  if (!semesterRow) {
    throw new ActionError("That semester was not found.");
  }
  const courseRows = await tx
    .select()
    .from(courses)
    .where(eq(courses.semesterId, semesterId))
    .orderBy(asc(courses.code));
  const courseIds = courseRows.map((row) => row.id);
  const teacherRows =
    courseIds.length > 0
      ? await tx
          .select()
          .from(teacherAssignments)
          .where(inArray(teacherAssignments.courseId, courseIds))
      : [];
  const meetingRows =
    courseIds.length > 0
      ? await tx
          .select()
          .from(weeklyMeetings)
          .where(inArray(weeklyMeetings.courseId, courseIds))
      : [];
  const changeRows = await tx
    .select()
    .from(calendarChanges)
    .where(eq(calendarChanges.semesterId, semesterId));
  const testRows =
    courseIds.length > 0
      ? await tx
          .select()
          .from(classTests)
          .where(inArray(classTests.courseId, courseIds))
      : [];
  const finalRows =
    courseIds.length > 0
      ? await tx
          .select()
          .from(finalExams)
          .where(inArray(finalExams.courseId, courseIds))
      : [];

  return {
    semester: {
      id: semesterRow.id,
      seriesCode: semesterRow.seriesCode,
      level: semesterRow.level,
      academicSession: semesterRow.academicSession,
      firstTeachingDate: semesterRow.firstTeachingDate,
      labFinals: semesterRow.labFinals,
      vacations: semesterRow.vacations,
      targetTeachingWeeks: semesterRow.targetTeachingWeeks,
      state: semesterRow.state as SemesterState,
      routinePublishedAt: semesterRow.routinePublishedAt
        ? semesterRow.routinePublishedAt.toISOString()
        : null,
      testsPublishedAt: semesterRow.testsPublishedAt
        ? semesterRow.testsPublishedAt.toISOString()
        : null,
      finalsPublishedAt: semesterRow.finalsPublishedAt
        ? semesterRow.finalsPublishedAt.toISOString()
        : null,
      version: semesterRow.version,
    },
    courses: courseRows.map((course) => ({
      id: course.id,
      code: course.code,
      title: course.title,
      type: course.type as CourseType,
      credits: course.credits,
      labSwitchAfterWeek: course.labSwitchAfterWeek,
      contact: course.contact,
      syllabus: course.syllabus,
      chapters: splitSyllabus(course.syllabus ?? null),
      teachers: teacherRows
        .filter((teacher) => teacher.courseId === course.id)
        .map((teacher) => ({
          id: teacher.id,
          courseId: teacher.courseId,
          teacherName: teacher.teacherName,
        })),
    })),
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
      originalDate: row.originalDate,
      replacesMeetingId: row.replacesMeetingId,
      secondTeacherAssignmentId: row.secondTeacherAssignmentId,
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
      topicKeys: row.topicKeys ?? [],
      slideCount: row.slideCount ?? null,
      slideIds: row.slideIds,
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
    results: [],
  };
}

async function getCourseForSemester(
  tx: ScheduleTx,
  courseId: string,
  semesterId: string,
) {
  const [course] = await tx
    .select()
    .from(courses)
    .where(and(eq(courses.id, courseId), eq(courses.semesterId, semesterId)))
    .limit(1);
  if (!course)
    throw new ActionError("That course was not found in this semester.");
  return course;
}

async function getTeacherForCourse(
  tx: ScheduleTx,
  teacherId: string,
  courseId: string,
) {
  const [teacher] = await tx
    .select()
    .from(teacherAssignments)
    .where(
      and(
        eq(teacherAssignments.id, teacherId),
        eq(teacherAssignments.courseId, courseId),
      ),
    )
    .limit(1);
  if (!teacher) {
    throw new ActionError(
      "That teacher is not assigned to the selected course.",
    );
  }
  return teacher;
}

async function assertNoAssessmentOverlap(
  tx: ScheduleTx,
  semesterId: string,
  candidate: {
    kind: CourseType | "final";
    date: string;
    startTime: string;
    endTime: string;
    excludeTestId?: string;
    excludeFinalId?: string;
  },
) {
  const candidateStart = utcMilliseconds(candidate.date, candidate.startTime);
  const candidateEnd = utcMilliseconds(candidate.date, candidate.endTime);
  const courseRows = await tx
    .select({ id: courses.id, type: courses.type })
    .from(courses)
    .where(eq(courses.semesterId, semesterId));
  const courseIds = courseRows.map((row) => row.id);
  if (courseIds.length === 0) return;

  const confirmedTests = await tx
    .select()
    .from(classTests)
    .where(
      and(
        inArray(classTests.courseId, courseIds),
        eq(classTests.state, "confirmed"),
      ),
    );
  for (const test of confirmedTests) {
    if (test.id === candidate.excludeTestId) continue;
    if (!test.confirmedDate) continue;
    if (
      test.confirmedDate === candidate.date &&
      courseRows.find((c) => c.id === test.courseId)?.type === candidate.kind
    )
      throw new ActionError(
        candidate.kind === "lab"
          ? "A lab quiz is already scheduled for this day."
          : "A class test is already scheduled for this day.",
      );
    const range = classTestTimeRange({
      periodStart: test.periodStart,
      periodCount: test.periodCount,
      customStartTime: test.customStartTime,
      customEndTime: test.customEndTime,
    });
    if (!range) continue;
    const otherStart = utcMilliseconds(test.confirmedDate, range.startTime);
    const otherEnd = utcMilliseconds(test.confirmedDate, range.endTime);
    if (timeRangesOverlap(candidateStart, candidateEnd, otherStart, otherEnd)) {
      throw new ActionError(
        "This assessment overlaps another class test in the same series.",
      );
    }
  }

  const finals = await tx
    .select()
    .from(finalExams)
    .where(inArray(finalExams.courseId, courseIds));
  for (const exam of finals) {
    if (exam.id === candidate.excludeFinalId) continue;
    if (
      candidate.kind === "final" &&
      exam.examDate === candidate.date &&
      courseRows.find((c) => c.id === exam.courseId)?.type === "theory"
    )
      throw new ActionError(
        "A semester exam is already scheduled for this day.",
      );
    const startTime = normalizeTime(exam.startTime);
    const endTime = normalizeTime(exam.endTime);
    if (!startTime || !endTime) continue;
    const otherStart = utcMilliseconds(exam.examDate, startTime);
    const otherEnd = utcMilliseconds(exam.examDate, endTime);
    if (timeRangesOverlap(candidateStart, candidateEnd, otherStart, otherEnd)) {
      throw new ActionError(
        "This assessment overlaps another assessment in the same series.",
      );
    }
  }
}

/* ─────────────────────────── Administrator actions ─────────────────────────── */

export async function createSeriesAction(input: {
  code: string;
}): Promise<ActionResult<{ code: string; label: string }>> {
  return runAction(async (access) => {
    requireAdmin(access);
    const code = String(input.code ?? "").trim();
    if (!/^\d{2}$/.test(code)) {
      throw new ActionError(
        "A series code must be exactly two digits, like 26.",
      );
    }
    const db = getScheduleDb();
    try {
      await db.insert(series).values({ code });
    } catch (error) {
      if (errorCode(error) === "23505") {
        throw new ActionError(`Series ${code} already exists.`);
      }
      throw error;
    }
    return { code, label: seriesLabel(code) };
  });
}

function requireRoleInput(input: RoleAssignment): RoleAssignment {
  const roll = String(input.roll ?? "").trim();
  if (!rollPattern.test(roll))
    throw new ActionError("Enter a seven-digit Mechatronics roll number.");
  const seriesCode = String(input.seriesCode ?? "").trim();
  if (!/^\d{2}$/.test(seriesCode))
    throw new ActionError("Choose a valid series.");
  if (input.role !== "cr" && input.role !== "cm")
    throw new ActionError("Choose a role.");
  return { roll, seriesCode, role: input.role };
}

export async function assignRoleAction(
  input: RoleAssignment,
): Promise<ActionResult> {
  return runAction(async (access) => {
    requireAdmin(access);
    const assignment = requireRoleInput(input);
    const { roll, seriesCode } = assignment;
    const db = getScheduleDb();
    const [seriesRow] = await db
      .select({ code: series.code })
      .from(series)
      .where(eq(series.code, seriesCode))
      .limit(1);
    if (!seriesRow) throw new ActionError("That series does not exist.");
    if (!(await approvedRoll(roll))) {
      const google = await verifiedClerkStudent(roll).catch(() => {
        throw new ActionError(
          "Could not check that roll with Google sign-in right now. Please try again.",
        );
      });
      if (!google)
        throw new ActionError(
          "No approved student uses this roll. Ask them to register, then approve their account.",
        );
    }
    await db
      .insert(studentRoles)
      .values({ ...assignment, assignedBy: access.userId })
      .onConflictDoNothing();
    return undefined;
  });
}

export async function removeRoleAction(
  input: RoleAssignment,
): Promise<ActionResult> {
  return runAction(async (access) => {
    requireAdmin(access);
    const { roll, seriesCode, role } = requireRoleInput(input);
    await getScheduleDb()
      .delete(studentRoles)
      .where(
        and(
          eq(studentRoles.roll, roll),
          eq(studentRoles.seriesCode, seriesCode),
          eq(studentRoles.role, role),
        ),
      );
    return undefined;
  });
}

/* ──────────────────────────── Semester setup actions ───────────────────────── */

export async function createSemesterAction(input: {
  seriesCode: string;
  level: string;
  academicSession: string;
  firstTeachingDate: string;
  targetTeachingWeeks: number;
  electiveCode?: string;
}): Promise<ActionResult<{ semesterId: string }>> {
  return runAction(async (access) => {
    const seriesCode = String(input.seriesCode ?? "").trim();
    requireEditor(access, seriesCode);
    const level = requireText(input.level, "Level", 3);
    if (!/^[1-4]-[12]$/.test(level)) {
      throw new ActionError("Level should look like 1-1 or 3-2.");
    }
    const academicSession = requireText(
      input.academicSession,
      "Academic session",
      9,
    );
    if (!isDateString(String(input.firstTeachingDate ?? ""))) {
      throw new ActionError("Enter a valid first teaching date.");
    }
    if (input.targetTeachingWeeks !== 13 && input.targetTeachingWeeks !== 14) {
      throw new ActionError("Target teaching weeks must be 13 or 14.");
    }
    const db = getScheduleDb();
    const semesterId = await db.transaction(async (tx) => {
      await lockSeries(tx, seriesCode);
      const [seriesRow] = await tx
        .select()
        .from(series)
        .where(eq(series.code, seriesCode))
        .limit(1);
      if (!seriesRow) throw new ActionError("That series does not exist.");
      const [existing] = await tx
        .select()
        .from(semesters)
        .where(
          and(
            eq(semesters.seriesCode, seriesCode),
            eq(semesters.level, level),
            eq(semesters.academicSession, academicSession),
          ),
        )
        .limit(1);
      if (existing) {
        throw new ActionError(
          "A semester with that level and academic session already exists for this series.",
        );
      }
      const [created] = await tx
        .insert(semesters)
        .values({
          seriesCode,
          level,
          academicSession,
          firstTeachingDate: input.firstTeachingDate,
          targetTeachingWeeks: input.targetTeachingWeeks,
          state: "draft",
        })
        .returning({ id: semesters.id });
      const newSemesterId = created.id;

      const available = await tx
        .select()
        .from(curriculum)
        .where(eq(curriculum.level, level));
      if (!available.length)
        throw new ActionError(
          "The curriculum for this level has not been imported.",
        );
      if (
        available.some((c) => c.elective) &&
        !available.some((c) => c.elective && c.code === input.electiveCode)
      ) {
        throw new ActionError("Choose one elective for this semester.");
      }
      await tx.insert(courses).values(
        available
          .filter((c) => !c.elective || c.code === input.electiveCode)
          .map(({ code, title, type, credits, contact, syllabus }) => ({
            semesterId: newSemesterId,
            code,
            title,
            type,
            credits,
            contact,
            syllabus,
          })),
      );
      return newSemesterId;
    });
    return { semesterId };
  });
}

export async function updateSemesterAction(input: {
  semesterId: string;
  seriesCode: string;
  level: string;
  academicSession: string;
  firstTeachingDate: string;
  targetTeachingWeeks: number;
  expectedVersion: number;
}): Promise<ActionResult> {
  return runAction(async (access) => {
    requireEditor(access, input.seriesCode);
    const level = requireText(input.level, "Level", 3);
    if (!/^[1-4]-[12]$/.test(level)) {
      throw new ActionError("Level should look like 1-1 or 3-2.");
    }
    const academicSession = requireText(
      input.academicSession,
      "Academic session",
      9,
    );
    if (!isDateString(String(input.firstTeachingDate ?? ""))) {
      throw new ActionError("Enter a valid first teaching date.");
    }
    if (input.targetTeachingWeeks !== 13 && input.targetTeachingWeeks !== 14) {
      throw new ActionError("Target teaching weeks must be 13 or 14.");
    }
    const db = getScheduleDb();
    await db.transaction(async (tx) => {
      await lockSeries(tx, input.seriesCode);
      const semester = await getSemesterForEdit(
        tx,
        input.semesterId,
        input.seriesCode,
        input.expectedVersion,
      );
      const [duplicate] = await tx
        .select()
        .from(semesters)
        .where(
          and(
            eq(semesters.seriesCode, input.seriesCode),
            eq(semesters.level, level),
            eq(semesters.academicSession, academicSession),
          ),
        )
        .limit(1);
      if (duplicate && duplicate.id !== semester.id) {
        throw new ActionError(
          "Another semester with that level and academic session already exists.",
        );
      }
      await tx
        .update(semesters)
        .set({
          level,
          academicSession,
          firstTeachingDate: input.firstTeachingDate,
          targetTeachingWeeks: input.targetTeachingWeeks,
          version: sql`${semesters.version} + 1`,
          updatedAt: new Date(),
        })
        .where(eq(semesters.id, semester.id));
    });
    return undefined;
  });
}

export async function activateSemesterAction(input: {
  semesterId: string;
  seriesCode: string;
  expectedVersion: number;
}): Promise<ActionResult> {
  return runAction(async (access) => {
    requireEditor(access, input.seriesCode);
    const db = getScheduleDb();
    await db.transaction(async (tx) => {
      await lockSeries(tx, input.seriesCode);
      const semester = await getSemesterForEdit(
        tx,
        input.semesterId,
        input.seriesCode,
        input.expectedVersion,
      );
      if (semester.state !== "draft") {
        throw new ActionError("Only a draft semester can be activated.");
      }
      await tx
        .update(semesters)
        .set({
          state: "archived",
          version: sql`${semesters.version} + 1`,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(semesters.seriesCode, input.seriesCode),
            eq(semesters.state, "active"),
          ),
        );
      await tx
        .update(semesters)
        .set({
          state: "active",
          version: sql`${semesters.version} + 1`,
          updatedAt: new Date(),
        })
        .where(eq(semesters.id, semester.id));
    });
    return undefined;
  });
}

type Details = { credits: string; contact: string; syllabus: string };
function courseDetails(input: Details) {
  const credits = input.credits.trim();
  if (
    credits &&
    (!/^\d{1,2}(\.\d{1,2})?$/.test(credits) || Number(credits) <= 0)
  )
    throw new ActionError(
      "Enter a positive credit value with up to two decimal places.",
    );
  return {
    credits: credits || null,
    contact: input.contact.trim()
      ? requireText(input.contact, "Contact time", 80)
      : null,
    syllabus: input.syllabus.trim()
      ? requireText(input.syllabus, "Syllabus", 30000)
      : null,
  };
}

export async function updateCurriculumAction(
  input: Details & { code: string; title: string; expectedVersion: number },
): Promise<ActionResult> {
  return runAction(async (access) => {
    requireAdmin(access);
    const { credits, contact, syllabus } = courseDetails(input);
    if (!credits || !contact || !syllabus)
      throw new ActionError("Enter credits, contact time and a syllabus.");
    const [saved] = await getScheduleDb()
      .update(curriculum)
      .set({
        credits,
        contact,
        syllabus,
        title: requireText(input.title, "Title", 160),
        updatedAt: new Date(),
        version: input.expectedVersion + 1,
      })
      .where(
        and(
          eq(curriculum.code, input.code),
          eq(curriculum.version, input.expectedVersion),
        ),
      )
      .returning({ code: curriculum.code });
    if (!saved)
      throw new ActionError(
        "The curriculum changed. Reload before editing.",
        true,
      );
    return undefined;
  });
}

export async function updateTeacherProfileAction(input: {
  ruetProfile?: string | null;
  name: string;
  fullName: string;
  expectedVersion: number;
}): Promise<ActionResult> {
  return runAction(async (access) => {
    requireAdmin(access);
    if (input.ruetProfile != null) {
      const { default: faculty } = await import("@/data/ruet-faculty.json");
      if (!faculty.some((p) => p.profile === input.ruetProfile))
        throw new ActionError("Select a RUET faculty profile.");
    }
    const [saved] = await getScheduleDb()
      .update(teachers)
      .set({
        ruetProfile: input.ruetProfile,
        fullName: requireText(input.fullName, "Full name", 160),
        updatedAt: new Date(),
        version: input.expectedVersion + 1,
      })
      .where(
        and(
          eq(teachers.name, input.name),
          eq(teachers.version, input.expectedVersion),
        ),
      )
      .returning({ name: teachers.name });
    if (!saved)
      throw new ActionError(
        "The teacher directory changed. Reload before editing.",
        true,
      );
    return undefined;
  });
}

export async function addCourseAction(input: {
  semesterId: string;
  seriesCode: string;
  code: string;
  title: string;
  type: CourseType;
  expectedVersion: number;
}): Promise<ActionResult<{ courseId: string }>> {
  return runAction(async (access) => {
    requireEditor(access, input.seriesCode);
    const code = requireText(input.code, "Course code", 24);
    const title = requireText(input.title, "Course title", 160);
    if (input.type !== "theory" && input.type !== "lab") {
      throw new ActionError("Course type must be theory or lab.");
    }
    const db = getScheduleDb();
    const courseId = await db.transaction(async (tx) => {
      await lockSeries(tx, input.seriesCode);
      await getSemesterForEdit(
        tx,
        input.semesterId,
        input.seriesCode,
        input.expectedVersion,
      );
      const [created] = await tx
        .insert(courses)
        .values({ semesterId: input.semesterId, code, title, type: input.type })
        .returning({ id: courses.id });
      await bumpSemesterVersion(tx, input.semesterId);
      return created.id;
    });
    return { courseId };
  });
}

export async function updateCourseAction(
  input: Details & {
    courseId: string;
    semesterId: string;
    seriesCode: string;
    code: string;
    title: string;
    type: CourseType;
    expectedVersion: number;
  },
): Promise<ActionResult> {
  return runAction(async (access) => {
    requireEditor(access, input.seriesCode);
    const code = requireText(input.code, "Course code", 24);
    const title = requireText(input.title, "Course title", 160);
    if (input.type !== "theory" && input.type !== "lab") {
      throw new ActionError("Course type must be theory or lab.");
    }
    const db = getScheduleDb();
    await db.transaction(async (tx) => {
      await lockSeries(tx, input.seriesCode);
      await getSemesterForEdit(
        tx,
        input.semesterId,
        input.seriesCode,
        input.expectedVersion,
      );
      const course = await getCourseForSemester(
        tx,
        input.courseId,
        input.semesterId,
      );
      if (input.type !== course.type) {
        const [meeting] = await tx
          .select({ id: weeklyMeetings.id })
          .from(weeklyMeetings)
          .where(eq(weeklyMeetings.courseId, course.id))
          .limit(1);
        const [change] = await tx
          .select({ id: calendarChanges.id })
          .from(calendarChanges)
          .where(eq(calendarChanges.courseId, course.id))
          .limit(1);
        if (meeting || change)
          throw new ActionError(
            "Remove the scheduled classes before changing the course type.",
          );
      }
      if (input.type === "lab") {
        const tests = await tx
          .select({ id: classTests.id })
          .from(classTests)
          .where(eq(classTests.courseId, course.id));
        if (tests.length > 0) {
          throw new ActionError(
            "Labs have no class tests. Remove this course's class tests before changing it to a lab.",
          );
        }
      }
      await tx
        .update(courses)
        .set({
          code,
          title,
          type: input.type,
          ...courseDetails(input),
          version: sql`${courses.version} + 1`,
          updatedAt: new Date(),
        })
        .where(eq(courses.id, course.id));
      await bumpSemesterVersion(tx, input.semesterId);
    });
    return undefined;
  });
}

export async function deleteCourseAction(input: {
  courseId: string;
  semesterId: string;
  seriesCode: string;
  expectedVersion: number;
}): Promise<ActionResult> {
  return runAction(async (access) => {
    requireEditor(access, input.seriesCode);
    const db = getScheduleDb();
    await db.transaction(async (tx) => {
      await lockSeries(tx, input.seriesCode);
      await getSemesterForEdit(
        tx,
        input.semesterId,
        input.seriesCode,
        input.expectedVersion,
      );
      const course = await getCourseForSemester(
        tx,
        input.courseId,
        input.semesterId,
      );
      const tests = await tx
        .select({ id: classTests.id })
        .from(classTests)
        .where(eq(classTests.courseId, course.id));
      const testIds = tests.map((test) => test.id);
      if (testIds.length > 0) {
        const results = await tx
          .select({ classTestId: privateResults.classTestId })
          .from(privateResults)
          .where(inArray(privateResults.classTestId, testIds))
          .limit(1);
        if (results.length > 0) {
          throw new ActionError(
            "This course has saved student results. Cancel or keep the course instead of deleting it.",
          );
        }
      }
      const teacherIds = (
        await tx
          .select({ id: teacherAssignments.id })
          .from(teacherAssignments)
          .where(eq(teacherAssignments.courseId, course.id))
      ).map((row) => row.id);
      const meetingIds = (
        await tx
          .select({ id: weeklyMeetings.id })
          .from(weeklyMeetings)
          .where(eq(weeklyMeetings.courseId, course.id))
      ).map((row) => row.id);
      await tx
        .delete(calendarChanges)
        .where(eq(calendarChanges.courseId, course.id));
      if (teacherIds.length > 0) {
        await tx
          .delete(calendarChanges)
          .where(inArray(calendarChanges.teacherAssignmentId, teacherIds));
      }
      if (meetingIds.length > 0) {
        await tx
          .delete(calendarChanges)
          .where(inArray(calendarChanges.weeklyMeetingId, meetingIds));
      }
      await tx
        .delete(weeklyMeetings)
        .where(eq(weeklyMeetings.courseId, course.id));
      if (testIds.length > 0) {
        await tx
          .delete(privateResults)
          .where(inArray(privateResults.classTestId, testIds));
        await tx.delete(classTests).where(eq(classTests.courseId, course.id));
      }
      const [savedFinal] = await tx
        .select({ id: finalExams.id })
        .from(finalExams)
        .innerJoin(
          privateFinalResults,
          eq(privateFinalResults.finalExamId, finalExams.id),
        )
        .where(eq(finalExams.courseId, course.id))
        .limit(1);
      if (savedFinal)
        throw new ActionError(
          "This course has saved semester exam marks and cannot be deleted.",
        );
      await tx.delete(finalExams).where(eq(finalExams.courseId, course.id));
      await tx
        .delete(teacherAssignments)
        .where(eq(teacherAssignments.courseId, course.id));
      await tx.delete(courses).where(eq(courses.id, course.id));
      await bumpSemesterVersion(tx, input.semesterId);
    });
    return undefined;
  });
}

export async function addTeacherAction(input: {
  courseId: string;
  semesterId: string;
  seriesCode: string;
  teacherName: string;
  expectedVersion: number;
}): Promise<ActionResult<{ teacherId: string }>> {
  return runAction(async (access) => {
    requireEditor(access, input.seriesCode);
    const teacherName = requireText(input.teacherName, "Teacher name", 160);
    const db = getScheduleDb();
    const teacherId = await db.transaction(async (tx) => {
      await lockSeries(tx, input.seriesCode);
      await getSemesterForEdit(
        tx,
        input.semesterId,
        input.seriesCode,
        input.expectedVersion,
      );
      await getCourseForSemester(tx, input.courseId, input.semesterId);
      await tx
        .insert(teachers)
        .values({ name: teacherName })
        .onConflictDoNothing();
      const [created] = await tx
        .insert(teacherAssignments)
        .values({ courseId: input.courseId, teacherName })
        .returning({ id: teacherAssignments.id });
      await bumpSemesterVersion(tx, input.semesterId);
      return created.id;
    });
    return { teacherId };
  });
}

export async function updateTeacherAction(input: {
  teacherId: string;
  courseId: string;
  semesterId: string;
  seriesCode: string;
  teacherName: string;
  expectedVersion: number;
}): Promise<ActionResult> {
  return runAction(async (access) => {
    requireEditor(access, input.seriesCode);
    const teacherName = requireText(input.teacherName, "Teacher name", 160);
    const db = getScheduleDb();
    await db.transaction(async (tx) => {
      await lockSeries(tx, input.seriesCode);
      await getSemesterForEdit(
        tx,
        input.semesterId,
        input.seriesCode,
        input.expectedVersion,
      );
      await getCourseForSemester(tx, input.courseId, input.semesterId);
      await tx
        .insert(teachers)
        .values({ name: teacherName })
        .onConflictDoNothing();
      const teacher = await getTeacherForCourse(
        tx,
        input.teacherId,
        input.courseId,
      );
      await tx
        .update(teacherAssignments)
        .set({ teacherName, updatedAt: new Date() })
        .where(eq(teacherAssignments.id, teacher.id));
      await bumpSemesterVersion(tx, input.semesterId);
    });
    return undefined;
  });
}

export async function deleteTeacherAction(input: {
  teacherId: string;
  semesterId: string;
  seriesCode: string;
  expectedVersion: number;
}): Promise<ActionResult> {
  return runAction(async (access) => {
    requireEditor(access, input.seriesCode);
    const db = getScheduleDb();
    await db.transaction(async (tx) => {
      await lockSeries(tx, input.seriesCode);
      await getSemesterForEdit(
        tx,
        input.semesterId,
        input.seriesCode,
        input.expectedVersion,
      );
      const [teacher] = await tx
        .select()
        .from(teacherAssignments)
        .where(eq(teacherAssignments.id, input.teacherId))
        .limit(1);
      if (!teacher) throw new ActionError("That teacher was not found.");
      await getCourseForSemester(tx, teacher.courseId, input.semesterId);
      const usedByMeetings = await tx
        .select({ id: weeklyMeetings.id })
        .from(weeklyMeetings)
        .where(
          or(
            eq(weeklyMeetings.teacherAssignmentId, teacher.id),
            eq(weeklyMeetings.secondTeacherAssignmentId, teacher.id),
          ),
        )
        .limit(1);
      const usedByTests = await tx
        .select({ id: classTests.id })
        .from(classTests)
        .where(eq(classTests.teacherAssignmentId, teacher.id))
        .limit(1);
      const usedByChanges = await tx
        .select({ id: calendarChanges.id })
        .from(calendarChanges)
        .where(
          or(
            eq(calendarChanges.teacherAssignmentId, teacher.id),
            eq(calendarChanges.secondTeacherAssignmentId, teacher.id),
          ),
        )
        .limit(1);
      if (usedByMeetings.length || usedByTests.length || usedByChanges.length) {
        throw new ActionError(
          "This teacher is used by routine entries, calendar changes, or class tests. Remove those first.",
        );
      }
      await tx
        .delete(teacherAssignments)
        .where(eq(teacherAssignments.id, teacher.id));
      await bumpSemesterVersion(tx, input.semesterId);
    });
    return undefined;
  });
}

/* ─────────────────────────── Routine edit actions ─────────────────────────── */

function validateLabGroup(
  group: LabGroup | null | undefined,
  type: CourseType,
) {
  if (group == null) return null;
  if (type !== "lab" || !["first", "second", "pending"].includes(group))
    throw new ActionError("Choose a valid lab group.");
  return group;
}

export async function saveWeeklyMeetingAction(input: {
  labSwitchAfterWeek?: number | null;
  labGroup?: LabGroup | null;
  secondTeacherAssignmentId?: string | null;
  switchWeek?: number | null;
  id?: string;
  semesterId: string;
  seriesCode: string;
  courseId: string;
  teacherAssignmentId: string;
  day: string;
  firstPeriod: number;
  periodCount: number;
  room: string;
  expectedVersion: number;
}): Promise<ActionResult<{ id: string }>> {
  return runAction(async (access) => {
    requireEditor(access, input.seriesCode);
    if (!isSchoolDay(input.day)) {
      throw new ActionError(
        "Classes can only be scheduled Saturday through Wednesday.",
      );
    }
    const firstPeriod = requireInteger(input.firstPeriod, "First period", 1, 9);
    const periodCount = requireInteger(input.periodCount, "Period count", 1, 9);
    if (!validatePeriodSpan(firstPeriod, periodCount)) {
      throw new ActionError(
        "Choose periods that stay within P1 through P9 and do not cross break or lunch.",
      );
    }
    const room = requireText(input.room, "Room", 80);
    const day = input.day as ScheduleDayName;
    const db = getScheduleDb();
    const meetingId = await db.transaction(async (tx) => {
      await lockSeries(tx, input.seriesCode);
      const semester = await getSemesterForEdit(
        tx,
        input.semesterId,
        input.seriesCode,
        input.expectedVersion,
      );
      const course = await getCourseForSemester(
        tx,
        input.courseId,
        input.semesterId,
      );
      if (course.type === "lab" && !validLabSlot(firstPeriod, periodCount))
        throw new ActionError(
          "Labs take three periods and must start at P1, P4 or P7.",
        );
      const labGroup = validateLabGroup(input.labGroup, course.type);
      const secondTeacherAssignmentId = input.secondTeacherAssignmentId ?? null;
      if (secondTeacherAssignmentId !== null) {
        if (secondTeacherAssignmentId === input.teacherAssignmentId)
          throw new ActionError("Choose two different teachers.");
        await getTeacherForCourse(
          tx,
          secondTeacherAssignmentId,
          input.courseId,
        );
      }
      const switchWeek =
        input.switchWeek == null
          ? null
          : requireInteger(
              input.switchWeek,
              "Switch week",
              2,
              semester.targetTeachingWeeks,
            );
      if (
        switchWeek &&
        (!secondTeacherAssignmentId || course.type !== "theory")
      )
        throw new ActionError("A teacher switch requires two theory teachers.");
      await getTeacherForCourse(tx, input.teacherAssignmentId, input.courseId);

      const data = await loadSemesterDataFromTx(tx, input.semesterId);
      const byId = new Map(data.courses.map((c) => [c.id, c]));
      const selected = byId.get(course.id)!;
      const others = data.weeklyMeetings.filter((m) => m.id !== input.id);
      const siblings = others.filter((m) => m.courseId === course.id);
      if (!weeklySlotAvailable(selected, others))
        throw new ActionError(
          course.code + " already has its maximum number of weekly slots.",
        );
      const requiredGroup = remainingLabGroup(selected, siblings);
      if (requiredGroup && labGroup !== requiredGroup)
        throw new ActionError(
          "Choose the other group for the second lab slot.",
        );
      if (
        splitLab(selected) &&
        (labGroup === null || input.labSwitchAfterWeek !== undefined)
      ) {
        selected.labSwitchAfterWeek =
          labGroup === null || input.labSwitchAfterWeek === null
            ? null
            : requireInteger(
                input.labSwitchAfterWeek,
                "Lab switch week",
                1,
                semester.targetTeachingWeeks - 1,
              );
        if (selected.labSwitchAfterWeek !== course.labSwitchAfterWeek) {
          await tx
            .update(courses)
            .set({
              labSwitchAfterWeek: selected.labSwitchAfterWeek,
              updatedAt: new Date(),
              version: sql`${courses.version} + 1`,
            })
            .where(eq(courses.id, course.id));
        }
      }
      const candidate = {
        id: input.id ?? "new",
        courseId: course.id,
        teacherAssignmentId: input.teacherAssignmentId,
        day,
        firstPeriod,
        periodCount,
        labGroup,
        room,
      };
      data.weeklyMeetings = [...others, candidate];
      const affected =
        selected.labSwitchAfterWeek !== course.labSwitchAfterWeek
          ? [...siblings, candidate]
          : [candidate];
      for (const slot of affected) {
        if (
          data.weeklyMeetings.some(
            (m) =>
              m.id !== slot.id &&
              meetingsConflict(slot, m, byId, semester.targetTeachingWeeks),
          )
        )
          throw new ActionError(
            "This slot overlaps another class or lab group during the semester.",
          );
        for (const change of data.calendarChanges) {
          if (
            change.action !== "add" ||
            change.day !== slot.day ||
            change.firstPeriod === null ||
            change.periodCount === null ||
            !periodRangesOverlap(
              slot.firstPeriod,
              slot.periodCount,
              change.firstPeriod,
              change.periodCount,
            )
          )
            continue;
          const week = change.weekStartDate ?? weekStartFor(change.targetDate!);
          const entries = buildRoutineBaseEntries(week, data);
          const occurrence = entries.find((e) => e.weeklyMeetingId === slot.id);
          if (occurrence && groupsOverlap(occurrence.labGroup, change.labGroup))
            throw new ActionError(
              "This slot overlaps a calendar exception on " +
                occurrence.date +
                ".",
            );
        }
      }

      if (input.id) {
        const [existing] = await tx
          .select()
          .from(weeklyMeetings)
          .where(eq(weeklyMeetings.id, input.id))
          .limit(1);
        if (!existing || !byId.has(existing.courseId)) {
          throw new ActionError(
            "That routine entry was not found in this semester.",
          );
        }
        await tx
          .update(weeklyMeetings)
          .set({
            courseId: input.courseId,
            teacherAssignmentId: input.teacherAssignmentId,
            secondTeacherAssignmentId,
            switchWeek,
            labGroup,
            day,
            firstPeriod,
            periodCount,
            room,
            version: sql`${weeklyMeetings.version} + 1`,
            updatedAt: new Date(),
          })
          .where(eq(weeklyMeetings.id, existing.id));
        await bumpSemesterVersion(tx, input.semesterId);
        return existing.id;
      }
      const [created] = await tx
        .insert(weeklyMeetings)
        .values({
          courseId: input.courseId,
          teacherAssignmentId: input.teacherAssignmentId,
          secondTeacherAssignmentId,
          switchWeek,
          labGroup,
          day,
          firstPeriod,
          periodCount,
          room,
        })
        .returning({ id: weeklyMeetings.id });
      await bumpSemesterVersion(tx, input.semesterId);
      return created.id;
    });
    return { id: meetingId };
  });
}

export async function deleteWeeklyMeetingAction(input: {
  id: string;
  semesterId: string;
  seriesCode: string;
  expectedVersion: number;
}): Promise<ActionResult> {
  return runAction(async (access) => {
    requireEditor(access, input.seriesCode);
    const db = getScheduleDb();
    await db.transaction(async (tx) => {
      await lockSeries(tx, input.seriesCode);
      await getSemesterForEdit(
        tx,
        input.semesterId,
        input.seriesCode,
        input.expectedVersion,
      );
      const [meeting] = await tx
        .select()
        .from(weeklyMeetings)
        .where(eq(weeklyMeetings.id, input.id))
        .limit(1);
      if (!meeting) throw new ActionError("That routine entry was not found.");
      await getCourseForSemester(tx, meeting.courseId, input.semesterId);
      await tx
        .delete(calendarChanges)
        .where(eq(calendarChanges.weeklyMeetingId, meeting.id));
      await tx.delete(weeklyMeetings).where(eq(weeklyMeetings.id, meeting.id));
      await bumpSemesterVersion(tx, input.semesterId);
    });
    return undefined;
  });
}

export async function addCalendarChangeAction(input: {
  originalDate?: string;
  secondTeacherAssignmentId?: string | null;
  replaceId?: string;
  labGroup?: LabGroup | null;
  semesterId: string;
  seriesCode: string;
  scope: "date" | "week";
  targetDate?: string | null;
  weekStartDate?: string | null;
  action: "add" | "remove";
  weeklyMeetingId?: string | null;
  courseId?: string | null;
  teacherAssignmentId?: string | null;
  day?: string | null;
  firstPeriod?: number | null;
  periodCount?: number | null;
  room?: string | null;
  expectedVersion: number;
}): Promise<ActionResult<{ id: string }>> {
  return runAction(async (access) => {
    requireEditor(access, input.seriesCode);
    if (input.scope !== "date" && input.scope !== "week") {
      throw new ActionError("Choose a date or a week for the calendar change.");
    }
    if (input.action !== "add" && input.action !== "remove") {
      throw new ActionError("Choose add or remove.");
    }

    let targetDate: string | null = null;
    let weekStartDate: string | null = null;
    if (input.scope === "date") {
      if (!input.targetDate || !isDateString(input.targetDate)) {
        throw new ActionError("Choose a valid date.");
      }
      targetDate = input.targetDate;
    } else {
      if (!input.weekStartDate || !isDateString(input.weekStartDate)) {
        throw new ActionError("Choose a valid date inside the week.");
      }
      weekStartDate = weekStartFor(input.weekStartDate);
    }

    const db = getScheduleDb();
    const changeId = await db.transaction(async (tx) => {
      await lockSeries(tx, input.seriesCode);
      await getSemesterForEdit(
        tx,
        input.semesterId,
        input.seriesCode,
        input.expectedVersion,
      );
      const data = await loadSemesterDataFromTx(tx, input.semesterId);
      const previous = data.calendarChanges.find(
        (c) => c.id === input.replaceId && c.action === "add",
      );
      if (input.replaceId && (!previous || input.action !== "add"))
        throw new ActionError("That calendar entry no longer exists.");
      const semesterCourseIds = new Set(
        data.courses.map((course) => course.id),
      );

      if (input.action === "remove") {
        if (!input.weeklyMeetingId) {
          throw new ActionError("Choose a routine entry to remove.");
        }
        const meeting = data.weeklyMeetings.find(
          (entry) => entry.id === input.weeklyMeetingId,
        );
        if (!meeting || !semesterCourseIds.has(meeting.courseId)) {
          throw new ActionError(
            "That routine entry was not found in this semester.",
          );
        }
        const [created] = await tx
          .insert(calendarChanges)
          .values({
            semesterId: input.semesterId,
            targetDate,
            weekStartDate,
            action: "remove",
            weeklyMeetingId: input.weeklyMeetingId,
          })
          .returning({ id: calendarChanges.id });
        await bumpSemesterVersion(tx, input.semesterId);
        return created.id;
      }

      if (!input.courseId || !input.teacherAssignmentId) {
        throw new ActionError(
          "Choose a course and teacher for the added class.",
        );
      }
      const course = await getCourseForSemester(
        tx,
        input.courseId,
        input.semesterId,
      );
      await getTeacherForCourse(tx, input.teacherAssignmentId, input.courseId);
      const secondTeacherAssignmentId = input.secondTeacherAssignmentId ?? null;
      if (secondTeacherAssignmentId) {
        if (secondTeacherAssignmentId === input.teacherAssignmentId)
          throw new ActionError("Choose two different teachers.");
        await getTeacherForCourse(
          tx,
          secondTeacherAssignmentId,
          input.courseId,
        );
      }
      let replacesMeetingId = previous?.replacesMeetingId ?? null;
      let originalDate =
        previous?.originalDate ?? previous?.targetDate ?? targetDate;
      if (!previous && input.weeklyMeetingId) {
        if (
          !input.originalDate ||
          !isDateString(input.originalDate) ||
          !targetDate
        )
          throw new ActionError("Choose a valid class date.");
        const source = buildRoutineBaseEntries(
          weekStartFor(input.originalDate),
          data,
        ).find(
          (entry) =>
            entry.weeklyMeetingId === input.weeklyMeetingId &&
            entry.date === input.originalDate,
        );
        if (!source)
          throw new ActionError(
            "That class is no longer scheduled on this date.",
          );
        replacesMeetingId = input.weeklyMeetingId;
        originalDate = input.originalDate;
      }
      const firstPeriod = requireInteger(
        input.firstPeriod,
        "First period",
        1,
        9,
      );
      const periodCount = requireInteger(
        input.periodCount,
        "Period count",
        1,
        9,
      );
      if (!validatePeriodSpan(firstPeriod, periodCount)) {
        throw new ActionError(
          "Choose periods that stay within P1 through P9 and do not cross break or lunch.",
        );
      }
      const room = requireText(input.room, "Room", 80);
      let day: ScheduleDayName;
      if (input.scope === "date" && targetDate) {
        const derived = dayNameForDate(targetDate);
        if (!isSchoolDay(derived)) {
          throw new ActionError(
            "Thursday and Friday are not teaching days. Choose Saturday through Wednesday.",
          );
        }
        day = derived;
      } else {
        if (!input.day || !isSchoolDay(input.day)) {
          throw new ActionError(
            "Choose a day from Saturday through Wednesday.",
          );
        }
        day = input.day;
      }

      const effectiveWeekStart = targetDate
        ? weekStartFor(targetDate)
        : (weekStartDate as string);
      const effectiveDate = targetDate
        ? targetDate
        : addDays(effectiveWeekStart, DAY_OFFSETS[day]);
      const labGroup = validateLabGroup(input.labGroup, course.type);
      const values = {
        semesterId: input.semesterId,
        targetDate,
        weekStartDate,
        originalDate,
        replacesMeetingId,
        action: "add" as const,
        labGroup,
        courseId: course.id,
        teacherAssignmentId: input.teacherAssignmentId,
        secondTeacherAssignmentId,
        day,
        firstPeriod,
        periodCount,
        room,
      };
      // Evaluate the proposed calendar, including its effect on teaching-week rotations.
      const id = previous?.id ?? crypto.randomUUID();
      data.calendarChanges = data.calendarChanges.filter((c) => c.id !== id);
      data.calendarChanges.push({ ...values, id, weeklyMeetingId: null });
      const conflict = buildRoutineBaseEntries(effectiveWeekStart, data).find(
        (entry) =>
          entry.key !== "change:" + id &&
          entry.date === effectiveDate &&
          groupsOverlap(labGroup, entry.labGroup) &&
          periodRangesOverlap(
            entry.firstPeriod,
            entry.periodCount,
            firstPeriod,
            periodCount,
          ),
      );
      if (conflict)
        throw new ActionError(
          "This class overlaps " + conflict.courseCode + " on that day.",
        );
      if (previous) {
        await tx
          .update(calendarChanges)
          .set({
            ...values,
            updatedAt: new Date(),
            version: sql`${calendarChanges.version} + 1`,
          })
          .where(eq(calendarChanges.id, id));
      } else {
        await tx.insert(calendarChanges).values({ ...values, id });
      }
      await bumpSemesterVersion(tx, input.semesterId);
      return id;
    });
    return { id: changeId };
  });
}

export async function deleteCalendarChangeAction(input: {
  id: string;
  semesterId: string;
  seriesCode: string;
  expectedVersion: number;
}): Promise<ActionResult> {
  return runAction(async (access) => {
    requireEditor(access, input.seriesCode);
    const db = getScheduleDb();
    await db.transaction(async (tx) => {
      await lockSeries(tx, input.seriesCode);
      await getSemesterForEdit(
        tx,
        input.semesterId,
        input.seriesCode,
        input.expectedVersion,
      );
      const [deleted] = await tx
        .delete(calendarChanges)
        .where(
          and(
            eq(calendarChanges.id, input.id),
            eq(calendarChanges.semesterId, input.semesterId),
          ),
        )
        .returning();
      if (!deleted)
        throw new ActionError("That calendar entry no longer exists.");
      // Deleting a replacement skips the occurrence instead of revealing its template again.
      if (deleted.replacesMeetingId && deleted.originalDate) {
        await tx.insert(calendarChanges).values({
          semesterId: input.semesterId,
          action: "remove",
          weeklyMeetingId: deleted.replacesMeetingId,
          weekStartDate: weekStartFor(deleted.originalDate),
        });
      }
      await bumpSemesterVersion(tx, input.semesterId);
    });
    return undefined;
  });
}

export async function publishSectionAction(input: {
  semesterId: string;
  seriesCode: string;
  section: "routine" | "tests" | "finals";
  expectedVersion: number;
}): Promise<ActionResult> {
  return runAction(async (access) => {
    requireEditor(access, input.seriesCode);
    if (!["routine", "tests", "finals"].includes(input.section)) {
      throw new ActionError("Choose a section to publish.");
    }
    const db = getScheduleDb();
    const newlyPublished = await db.transaction(async (tx) => {
      await lockSeries(tx, input.seriesCode);
      const semester = await getSemesterForEdit(
        tx,
        input.semesterId,
        input.seriesCode,
        input.expectedVersion,
      );
      const alreadyPublished =
        input.section === "routine"
          ? semester.routinePublishedAt
          : input.section === "tests"
            ? semester.testsPublishedAt
            : semester.finalsPublishedAt;
      if (alreadyPublished) return false;
      const publishedAt = new Date();
      if (input.section === "routine") {
        const issue = timetableIssue(
          await loadSemesterDataFromTx(tx, semester.id),
        );
        if (issue) throw new ActionError(issue);
        await tx
          .update(semesters)
          .set({
            routinePublishedAt: publishedAt,
            version: sql`${semesters.version} + 1`,
            updatedAt: new Date(),
          })
          .where(eq(semesters.id, semester.id));
      } else if (input.section === "tests") {
        const issue = classTestIssue(
          await loadSemesterDataFromTx(tx, semester.id),
        );
        if (issue) throw new ActionError(issue);
        await tx
          .update(semesters)
          .set({
            testsPublishedAt: publishedAt,
            version: sql`${semesters.version} + 1`,
            updatedAt: new Date(),
          })
          .where(eq(semesters.id, semester.id));
      } else {
        await tx
          .update(semesters)
          .set({
            finalsPublishedAt: publishedAt,
            version: sql`${semesters.version} + 1`,
            updatedAt: new Date(),
          })
          .where(eq(semesters.id, semester.id));
      }
      return true;
    });
    if (newlyPublished) {
      notifySchedulePublished(input.section, input.seriesCode);
    }
    return undefined;
  });
}

/* ───────────────────────── Assessment edit actions ─────────────────────────── */

async function nextTestSlot(
  tx: ScheduleTx,
  teacherAssignmentId: string,
  enforceLimit: boolean,
  editingId?: string,
) {
  const existing = await tx
    .select({
      id: classTests.id,
      slotNumber: classTests.slotNumber,
      state: classTests.state,
      plannedWeek: classTests.plannedWeek,
      plannedDay: classTests.plannedDay,
      confirmedDate: classTests.confirmedDate,
    })
    .from(classTests)
    .where(eq(classTests.teacherAssignmentId, teacherAssignmentId));
  if (
    enforceLimit &&
    existing.filter((test) => test.id !== editingId && hasTestSlot(test))
      .length >= TESTS_PER_TEACHER
  )
    throw new ActionError(
      "This teacher already has two class tests for this course.",
    );
  return (
    existing.find((t) => t.id === editingId)?.slotNumber ??
    existing.reduce((max, row) => Math.max(max, row.slotNumber), 0) + 1
  );
}

export async function addClassTestAction(input: {
  semesterId: string;
  seriesCode: string;
  courseId: string;
  teacherAssignmentId: string;
  plannedWeek: number | null;
  plannedDay: ScheduleDayName | null;
  expectedVersion: number;
}): Promise<ActionResult<{ testId: string }>> {
  return runAction(async (access) => {
    requireEditor(access, input.seriesCode);
    const plannedDay = input.plannedDay ?? null;
    if (plannedDay !== null && !isSchoolDay(plannedDay))
      throw new ActionError("Choose a school day.");
    let plannedWeek: number | null = null;
    if (input.plannedWeek !== null && input.plannedWeek !== undefined) {
      plannedWeek = requireInteger(input.plannedWeek, "Planned week", 1, 60);
    }
    const db = getScheduleDb();
    const testId = await db.transaction(async (tx) => {
      await lockSeries(tx, input.seriesCode);
      await getSemesterForEdit(
        tx,
        input.semesterId,
        input.seriesCode,
        input.expectedVersion,
      );
      const course = await getCourseForSemester(
        tx,
        input.courseId,
        input.semesterId,
      );
      if (course.type === "lab") {
        throw new ActionError(
          "Class tests can only be scheduled for theory courses.",
        );
      }
      await getTeacherForCourse(tx, input.teacherAssignmentId, input.courseId);
      const nextSlot = await nextTestSlot(tx, input.teacherAssignmentId, true);
      const [created] = await tx
        .insert(classTests)
        .values({
          courseId: input.courseId,
          teacherAssignmentId: input.teacherAssignmentId,
          slotNumber: nextSlot,
          plannedWeek,
          plannedDay,
          state: "planned",
        })
        .returning({ id: classTests.id });
      await bumpSemesterVersion(tx, input.semesterId);
      return created.id;
    });
    return { testId };
  });
}

export async function saveClassTestAction(input: {
  id?: string;
  semesterId: string;
  seriesCode: string;
  courseId: string;
  teacherAssignmentId: string;
  plannedWeek: number | null;
  plannedDay: ScheduleDayName | null;
  state: ClassTestState;
  confirmedDate: string | null;
  timeMode: "period" | "custom";
  periodStart: number | null;
  periodCount: number | null;
  customStartTime: string | null;
  customEndTime: string | null;
  room: string | null;
  topicKeys?: string[];
  slideCount?: number | null;
  slideIds?: string[];
  cancellationNotice: string | null;
  expectedVersion: number;
}): Promise<ActionResult<{ id: string }>> {
  return runAction(async (access) => {
    requireEditor(access, input.seriesCode);
    if (!["planned", "confirmed", "cancelled"].includes(input.state)) {
      throw new ActionError("Choose a valid class test state.");
    }
    const plannedDay = input.plannedDay ?? null;
    if (plannedDay !== null && !isSchoolDay(plannedDay))
      throw new ActionError("Choose a school day.");
    let plannedWeek: number | null = null;
    if (input.plannedWeek !== null && input.plannedWeek !== undefined) {
      plannedWeek = requireInteger(input.plannedWeek, "Planned week", 1, 60);
    }
    const room = optionalText(input.room, 80);
    let slideCount: number | null = null;
    if (input.slideCount != null) {
      slideCount = requireInteger(input.slideCount, "Slides to study", 0, 999);
    }
    if (input.topicKeys != null && !Array.isArray(input.topicKeys)) {
      throw new ActionError("Choose topics from the course syllabus.");
    }

    let confirmedDate: string | null = null;
    let periodStart: number | null = null;
    let periodCount: number | null = null;
    let customStartTime: string | null = null;
    let customEndTime: string | null = null;
    let cancellationNotice: string | null = null;

    const parseSchedule = () => {
      if (input.timeMode === "period") {
        const ps = requireInteger(input.periodStart, "Period start", 1, 9);
        const pc = requireInteger(input.periodCount, "Period count", 1, 9);
        if (!validatePeriodSpan(ps, pc)) {
          throw new ActionError(
            "Choose periods that stay within P1 through P9 and do not cross break or lunch.",
          );
        }
        return {
          periodStart: ps,
          periodCount: pc,
          customStartTime: null,
          customEndTime: null,
        };
      }
      const start = normalizeTime(input.customStartTime);
      const end = normalizeTime(input.customEndTime);
      if (!start || !end || !isTimeString(start) || !isTimeString(end)) {
        throw new ActionError("Enter valid custom start and end times.");
      }
      if (timeToMinutes(end) <= timeToMinutes(start)) {
        throw new ActionError("Custom end time must be after the start time.");
      }
      return {
        periodStart: null,
        periodCount: null,
        customStartTime: start,
        customEndTime: end,
      };
    };

    if (input.state === "confirmed") {
      if (!input.confirmedDate || !isDateString(input.confirmedDate)) {
        throw new ActionError("A confirmed class test needs a valid date.");
      }
      confirmedDate = input.confirmedDate;
      const schedule = parseSchedule();
      periodStart = schedule.periodStart;
      periodCount = schedule.periodCount;
      customStartTime = schedule.customStartTime;
      customEndTime = schedule.customEndTime;
    } else if (input.state === "planned") {
      if (
        input.timeMode === "period" &&
        input.periodStart &&
        input.periodCount
      ) {
        if (validatePeriodSpan(input.periodStart, input.periodCount)) {
          periodStart = input.periodStart;
          periodCount = input.periodCount;
        }
      } else if (input.timeMode === "custom") {
        const start = normalizeTime(input.customStartTime);
        const end = normalizeTime(input.customEndTime);
        if (
          start &&
          end &&
          isTimeString(start) &&
          isTimeString(end) &&
          timeToMinutes(end) > timeToMinutes(start)
        ) {
          customStartTime = start;
          customEndTime = end;
        }
      }
    } else {
      cancellationNotice = requireText(
        input.cancellationNotice,
        "Cancellation notice",
        500,
      );
      if (input.confirmedDate && isDateString(input.confirmedDate)) {
        confirmedDate = input.confirmedDate;
      }
      if (
        input.timeMode === "period" &&
        input.periodStart &&
        input.periodCount
      ) {
        if (validatePeriodSpan(input.periodStart, input.periodCount)) {
          periodStart = input.periodStart;
          periodCount = input.periodCount;
        }
      } else if (input.timeMode === "custom") {
        const start = normalizeTime(input.customStartTime);
        const end = normalizeTime(input.customEndTime);
        if (
          start &&
          end &&
          isTimeString(start) &&
          isTimeString(end) &&
          timeToMinutes(end) > timeToMinutes(start)
        ) {
          customStartTime = start;
          customEndTime = end;
        }
      }
    }

    const db = getScheduleDb();
    const savedId = await db.transaction(async (tx) => {
      await lockSeries(tx, input.seriesCode);
      await getSemesterForEdit(
        tx,
        input.semesterId,
        input.seriesCode,
        input.expectedVersion,
      );
      const course = await getCourseForSemester(
        tx,
        input.courseId,
        input.semesterId,
      );
      await getTeacherForCourse(tx, input.teacherAssignmentId, input.courseId);

      const topicTextByKey = new Map<string, string>();
      for (const chapter of splitSyllabus(course.syllabus ?? null)) {
        for (const topic of chapter.topics) {
          topicTextByKey.set(topic.key, topic.text);
        }
      }
      const requestedKeys = input.topicKeys ?? [];
      if (!Array.isArray(requestedKeys)) {
        throw new ActionError("Choose topics from the course syllabus.");
      }
      const seenKeys = new Set<string>();
      const topicKeys: string[] = [];
      for (const key of requestedKeys) {
        if (typeof key !== "string" || !topicTextByKey.has(key)) {
          throw new ActionError("Choose topics from this course's syllabus.");
        }
        if (seenKeys.has(key)) continue;
        seenKeys.add(key);
        topicKeys.push(key);
      }
      if (topicKeys.length) {
        const assigned = await tx
          .select({ key: topicProgress.topicKey })
          .from(topicProgress)
          .where(
            and(
              eq(topicProgress.courseId, course.id),
              eq(topicProgress.teacherId, input.teacherAssignmentId),
              inArray(topicProgress.topicKey, topicKeys),
            ),
          );
        if (assigned.length !== topicKeys.length)
          throw new ActionError("Choose only topics assigned to this teacher.");
      }
      if (
        input.slideIds !== undefined &&
        (!Array.isArray(input.slideIds) ||
          input.slideIds.some((id) => typeof id !== "string"))
      )
        throw new ActionError("Choose valid lecture slides.");
      const slideIds = [...new Set(input.slideIds ?? [])];
      if (slideIds.length) {
        const owned = await tx
          .select({ id: lectureSlides.id })
          .from(lectureSlides)
          .where(
            and(
              eq(lectureSlides.courseId, course.id),
              eq(lectureSlides.teacherAssignmentId, input.teacherAssignmentId),
            ),
          );
        const available = new Set(owned.map((s) => s.id));
        if (slideIds.some((id) => !available.has(id)))
          throw new ActionError(
            "Choose slides uploaded for this teacher and course.",
          );
      }
      if (input.slideIds !== undefined) slideCount = slideIds.length || null;
      const topics =
        topicKeys
          .map((key) => topicTextByKey.get(key))
          .filter((text): text is string => !!text)
          .join("; ") || null;

      if (input.state === "confirmed" && confirmedDate) {
        const range = classTestTimeRange({
          periodStart,
          periodCount,
          customStartTime,
          customEndTime,
        });
        if (!range) {
          throw new ActionError(
            "A confirmed class test needs a complete time.",
          );
        }
        await assertNoAssessmentOverlap(tx, input.semesterId, {
          date: confirmedDate,
          startTime: range.startTime,
          endTime: range.endTime,
          kind: course.type,
          excludeTestId: input.id,
        });
      }

      const slotNumber = await nextTestSlot(
        tx,
        input.teacherAssignmentId,
        course.type === "theory" &&
          hasTestSlot({
            state: input.state,
            confirmedDate,
            plannedDay,
            plannedWeek,
          }),
        input.id,
      );
      const values = {
        courseId: input.courseId,
        teacherAssignmentId: input.teacherAssignmentId,
        plannedWeek,
        plannedDay,
        published: course.type === "lab",
        slotNumber,
        confirmedDate,
        periodStart,
        periodCount,
        customStartTime,
        customEndTime,
        room,
        topics,
        topicKeys,
        slideCount,
        slideIds,
        state: input.state,
        cancellationNotice,
      };

      if (input.id) {
        const [existing] = await tx
          .select()
          .from(classTests)
          .where(eq(classTests.id, input.id))
          .limit(1);
        if (!existing) throw new ActionError("That class test was not found.");
        const [existingCourse] = await tx
          .select()
          .from(courses)
          .where(eq(courses.id, existing.courseId))
          .limit(1);
        if (!existingCourse || existingCourse.semesterId !== input.semesterId) {
          throw new ActionError(
            "That class test was not found in this semester.",
          );
        }
        const keepLegacyTopics =
          existing.courseId === input.courseId &&
          !existing.topicKeys.length &&
          !topicKeys.length;
        await tx
          .update(classTests)
          .set({
            ...values,
            topics: keepLegacyTopics ? existing.topics : topics,
            version: sql`${classTests.version} + 1`,
            updatedAt: new Date(),
          })
          .where(eq(classTests.id, existing.id));
        await bumpSemesterVersion(tx, input.semesterId);
        return existing.id;
      }

      const [created] = await tx
        .insert(classTests)
        .values(values)
        .returning({ id: classTests.id });
      await bumpSemesterVersion(tx, input.semesterId);
      return created.id;
    });
    return { id: savedId };
  });
}

export async function deleteClassTestAction(input: {
  id: string;
  semesterId: string;
  seriesCode: string;
  expectedVersion: number;
}): Promise<ActionResult> {
  return runAction(async (access) => {
    requireEditor(access, input.seriesCode);
    const db = getScheduleDb();
    await db.transaction(async (tx) => {
      await lockSeries(tx, input.seriesCode);
      await getSemesterForEdit(
        tx,
        input.semesterId,
        input.seriesCode,
        input.expectedVersion,
      );
      const [test] = await tx
        .select()
        .from(classTests)
        .where(eq(classTests.id, input.id))
        .limit(1);
      if (!test) throw new ActionError("That class test was not found.");
      await getCourseForSemester(tx, test.courseId, input.semesterId);
      const results = await tx
        .select({ classTestId: privateResults.classTestId })
        .from(privateResults)
        .where(eq(privateResults.classTestId, test.id))
        .limit(1);
      if (results.length > 0) {
        throw new ActionError(
          "This test has saved student results and cannot be removed.",
        );
      }
      await tx.delete(classTests).where(eq(classTests.id, test.id));
      await bumpSemesterVersion(tx, input.semesterId);
    });
    return undefined;
  });
}

function syllabusTopicTextByKey(syllabus: string | null) {
  const map = new Map<string, string>();
  for (const chapter of splitSyllabus(syllabus ?? null)) {
    for (const topic of chapter.topics) {
      map.set(topic.key, topic.text);
    }
  }
  return map;
}

export async function changeCourseBookAction(
  input: {
    courseId: string;
    semesterId: string;
    seriesCode: string;
    expectedVersion: number;
  } & (
    | { remove: true; id: string }
    | { remove: false; id?: string; title: string; author: string; url: string }
  ),
): Promise<ActionResult<void>> {
  return runAction(async (access) => {
    requireContentEditor(access, input.seriesCode);
    await getScheduleDb().transaction(async (tx) => {
      await lockSeries(tx, input.seriesCode);
      await getSemesterForEdit(
        tx,
        input.semesterId,
        input.seriesCode,
        input.expectedVersion,
      );
      await getCourseForSemester(tx, input.courseId, input.semesterId);
      const scope = (id: string) =>
        and(eq(courseBooks.id, id), eq(courseBooks.courseId, input.courseId));
      if (input.remove === true) {
        const [removed] = await tx
          .delete(courseBooks)
          .where(scope(input.id))
          .returning({ id: courseBooks.id });
        if (!removed) throw new ActionError("Book unavailable.");
      } else {
        const title = requireText(input.title, "Book title", 200);
        const author = optionalText(input.author, 200);
        const url = optionalText(input.url, 2048);
        if (url && (!URL.canParse(url) || new URL(url).protocol !== "https:"))
          throw new ActionError("Enter a valid HTTPS link.");
        const fields = { title, author, url };
        if (input.id) {
          const [updated] = await tx
            .update(courseBooks)
            .set(fields)
            .where(scope(input.id))
            .returning({ id: courseBooks.id });
          if (!updated) throw new ActionError("Book unavailable.");
        } else
          await tx
            .insert(courseBooks)
            .values({ ...fields, courseId: input.courseId });
      }
      await bumpSemesterVersion(tx, input.semesterId);
    });
  });
}

export async function saveLectureSlideAction(input: {
  id?: string;
  semesterId: string;
  seriesCode: string;
  courseId: string;
  teacherAssignmentId: string;
  title: string;
  driveUrl: string;
  topicKeys?: string[];
  expectedVersion: number;
}): Promise<ActionResult<{ id: string }>> {
  return runAction(async (access) => {
    requireContentEditor(access, input.seriesCode);
    const title = requireText(input.title, "Slide title", 160);
    const parsedLink = parseDriveLink(input.driveUrl);
    if (!parsedLink) {
      throw new ActionError("Enter a valid Google Drive link.");
    }
    const driveUrl = canonicalDriveUrl(parsedLink);
    const db = getScheduleDb();
    const savedId = await db.transaction(async (tx) => {
      await lockSeries(tx, input.seriesCode);
      await getSemesterForEdit(
        tx,
        input.semesterId,
        input.seriesCode,
        input.expectedVersion,
      );
      const course = await getCourseForSemester(
        tx,
        input.courseId,
        input.semesterId,
      );
      await getTeacherForCourse(tx, input.teacherAssignmentId, input.courseId);
      const topicTextByKey = syllabusTopicTextByKey(course.syllabus);
      const requestedKeys = input.topicKeys ?? [];
      if (!Array.isArray(requestedKeys)) {
        throw new ActionError("Choose topics from this course's syllabus.");
      }
      const seenKeys = new Set<string>();
      const topicKeys: string[] = [];
      for (const key of requestedKeys) {
        if (typeof key !== "string" || !topicTextByKey.has(key)) {
          throw new ActionError("Choose topics from this course's syllabus.");
        }
        if (seenKeys.has(key)) continue;
        seenKeys.add(key);
        topicKeys.push(key);
      }
      if (topicKeys.length) {
        const owners = await tx
          .select({ teacherId: topicProgress.teacherId })
          .from(topicProgress)
          .where(
            and(
              eq(topicProgress.courseId, course.id),
              inArray(topicProgress.topicKey, topicKeys),
            ),
          );
        if (
          owners.some(
            (owner) =>
              owner.teacherId && owner.teacherId !== input.teacherAssignmentId,
          )
        )
          throw new ActionError(
            "One or more topics belong to another teacher. Change their assignment in Manage topics first.",
          );
        await tx
          .insert(topicProgress)
          .values(
            topicKeys.map((topicKey) => ({
              courseId: course.id,
              topicKey,
              teacherId: input.teacherAssignmentId,
            })),
          )
          .onConflictDoUpdate({
            target: [topicProgress.courseId, topicProgress.topicKey],
            set: { teacherId: input.teacherAssignmentId },
          });
      }
      if (input.id) {
        const [slide] = await tx
          .select()
          .from(lectureSlides)
          .where(eq(lectureSlides.id, input.id))
          .limit(1);
        if (!slide) throw new ActionError("That lecture slide was not found.");
        if (slide.courseId !== input.courseId) {
          throw new ActionError(
            "That lecture slide belongs to a different course.",
          );
        }
        await tx
          .update(lectureSlides)
          .set({
            teacherAssignmentId: input.teacherAssignmentId,
            version: sql`${lectureSlides.version} + 1`,
            taughtTopicKeys: slide.taughtTopicKeys.filter((key) =>
              topicKeys.includes(key),
            ),
            taughtWithoutTopics: !topicKeys.length && slide.taughtWithoutTopics,
            title,
            driveUrl,
            topicKeys,
            updatedAt: new Date(),
          })
          .where(eq(lectureSlides.id, slide.id));
        await bumpSemesterVersion(tx, input.semesterId);
        return slide.id;
      }
      const [existing] = await tx
        .select({ sortOrder: lectureSlides.sortOrder })
        .from(lectureSlides)
        .where(eq(lectureSlides.courseId, input.courseId))
        .orderBy(desc(lectureSlides.sortOrder))
        .limit(1);
      const sortOrder = existing ? existing.sortOrder + 1 : 0;
      const [created] = await tx
        .insert(lectureSlides)
        .values({
          courseId: input.courseId,
          teacherAssignmentId: input.teacherAssignmentId,
          title,
          driveUrl,
          topicKeys,
          sortOrder,
        })
        .returning({ id: lectureSlides.id });
      await bumpSemesterVersion(tx, input.semesterId);
      return created.id;
    });
    return { id: savedId };
  });
}

export async function setSlideCoverageAction(input: {
  seriesCode: string;
  semesterId: string;
  courseId: string;
  expectedVersion: number;
  slideId: string;
  keys: string[];
  taughtWithoutTopics: boolean;
}): Promise<ActionResult> {
  return runAction(async (access) => {
    requireContentEditor(access, input.seriesCode);
    await getScheduleDb().transaction(async (tx) => {
      await lockSeries(tx, input.seriesCode);
      await getSemesterForEdit(
        tx,
        input.semesterId,
        input.seriesCode,
        input.expectedVersion,
      );
      const course = await getCourseForSemester(
        tx,
        input.courseId,
        input.semesterId,
      );
      const [slide] = await tx
        .select()
        .from(lectureSlides)
        .where(
          and(
            eq(lectureSlides.id, input.slideId),
            eq(lectureSlides.courseId, course.id),
          ),
        )
        .limit(1);
      if (!slide) throw new ActionError("This slide is no longer available.");
      const syllabus = syllabusTopicTextByKey(course.syllabus);
      const valid = new Set(slide.topicKeys.filter((key) => syllabus.has(key)));
      if (
        !Array.isArray(input.keys) ||
        input.keys.some((key) => !valid.has(key)) ||
        typeof input.taughtWithoutTopics !== "boolean" ||
        (valid.size && input.taughtWithoutTopics)
      )
        throw new ActionError("Choose only topics linked to this slide.");
      await tx
        .update(lectureSlides)
        .set({
          taughtTopicKeys: [...new Set(input.keys)],
          taughtWithoutTopics: input.taughtWithoutTopics,
          updatedAt: new Date(),
          version: sql`${lectureSlides.version} + 1`,
        })
        .where(eq(lectureSlides.id, slide.id));
      await bumpSemesterVersion(tx, input.semesterId);
    });
    return undefined;
  });
}

async function writeTopicStudy(
  tx: ScheduleTx,
  userId: string,
  courseId: string,
  keys: string[],
  status: TopicStudyStatus | null,
  preserveLearned = false,
) {
  const table = privateTopicProgress;
  if (status === null) {
    await tx
      .delete(table)
      .where(
        and(
          eq(table.userId, userId),
          eq(table.courseId, courseId),
          inArray(table.topicKey, keys),
        ),
      );
    return;
  }
  const insert = tx
    .insert(table)
    .values(keys.map((topicKey) => ({ userId, courseId, topicKey, status })));
  if (preserveLearned && status === "Studying")
    await insert.onConflictDoNothing();
  else
    await insert.onConflictDoUpdate({
      target: [table.userId, table.courseId, table.topicKey],
      set: { status },
    });
  if (status === "Learned") await earnTopicXp(tx, userId, courseId, keys);
}

export async function setTopicStudyAction(input: {
  courseId: string;
  topicKey: string;
  status: TopicStudyStatus | null;
}): Promise<ActionResult> {
  return runAction(async (access) => {
    const { courseId, topicKey, status } = input;
    if (status !== null && status !== "Studying" && status !== "Learned")
      throw new ActionError("Invalid topic status.");
    await getScheduleDb().transaction(async (tx) => {
      const [course] = await tx
        .select({ syllabus: courses.syllabus })
        .from(courses)
        .innerJoin(semesters, eq(semesters.id, courses.semesterId))
        .where(
          and(
            eq(courses.id, courseId),
            eq(semesters.seriesCode, access.ownSeries),
            eq(semesters.state, "active"),
          ),
        )
        .for("share");
      if (!course || !syllabusTopicTextByKey(course.syllabus).has(topicKey))
        throw new ActionError("Choose a topic in your active semester.");
      await writeTopicStudy(tx, access.studentId, courseId, [topicKey], status);
    });
    return undefined;
  });
}

export async function setStudyProgressAction(input: {
  slideId: string;
  status: StudyStatus | null;
}): Promise<ActionResult> {
  return runAction(async (access) => {
    const { slideId, status } = input;
    if (status !== null && status !== "In progress" && status !== "Done")
      throw new ActionError("Invalid study status.");
    await getScheduleDb().transaction(async (tx) => {
      const [slide] = await tx
        .select({
          courseId: lectureSlides.courseId,
          keys: lectureSlides.topicKeys,
          syllabus: courses.syllabus,
        })
        .from(lectureSlides)
        .innerJoin(courses, eq(courses.id, lectureSlides.courseId))
        .innerJoin(semesters, eq(semesters.id, courses.semesterId))
        .where(
          and(
            eq(lectureSlides.id, slideId),
            eq(semesters.seriesCode, access.ownSeries),
            eq(semesters.state, "active"),
          ),
        )
        .limit(1)
        .for("share");
      if (!slide)
        throw new ActionError("Choose a slide in your active semester.");
      const userId = access.studentId;
      const syllabus = syllabusTopicTextByKey(slide.syllabus);
      const keys = [
        ...new Set(slide.keys.filter((key) => syllabus.has(key))),
      ].sort();
      if (keys.length) {
        await writeTopicStudy(
          tx,
          userId,
          slide.courseId,
          keys,
          status === "Done"
            ? "Learned"
            : status === "In progress"
              ? "Studying"
              : null,
          true,
        );
        return;
      }
      if (status === null) {
        await tx
          .delete(privateSlideProgress)
          .where(
            and(
              eq(privateSlideProgress.userId, userId),
              eq(privateSlideProgress.slideId, slideId),
            ),
          );
      } else {
        await tx
          .insert(privateSlideProgress)
          .values({ userId, slideId, status })
          .onConflictDoUpdate({
            target: [privateSlideProgress.userId, privateSlideProgress.slideId],
            set: { status },
          });
      }
    });
    return undefined;
  });
}

export async function deleteLectureSlideAction(input: {
  id: string;
  semesterId: string;
  seriesCode: string;
  expectedVersion: number;
}): Promise<ActionResult> {
  return runAction(async (access) => {
    requireContentEditor(access, input.seriesCode);
    const db = getScheduleDb();
    await db.transaction(async (tx) => {
      await lockSeries(tx, input.seriesCode);
      await getSemesterForEdit(
        tx,
        input.semesterId,
        input.seriesCode,
        input.expectedVersion,
      );
      const [slide] = await tx
        .select()
        .from(lectureSlides)
        .where(eq(lectureSlides.id, input.id))
        .limit(1);
      if (!slide) throw new ActionError("That lecture slide was not found.");
      const [course] = await tx
        .select({ id: courses.id })
        .from(courses)
        .where(
          and(
            eq(courses.id, slide.courseId),
            eq(courses.semesterId, input.semesterId),
          ),
        )
        .limit(1);
      if (!course)
        throw new ActionError(
          "That lecture slide was not found in this semester.",
        );
      await tx.delete(lectureSlides).where(eq(lectureSlides.id, slide.id));
      await bumpSemesterVersion(tx, input.semesterId);
    });
    return undefined;
  });
}

export async function saveLabFinalsAction(input: {
  semesterId: string;
  seriesCode: string;
  expectedVersion: number;
  plan: LabFinals;
}): Promise<ActionResult<void>> {
  return runAction(async (access) => {
    requireEditor(access, input.seriesCode);
    await getScheduleDb().transaction(async (tx) => {
      await lockSeries(tx, input.seriesCode);
      await getSemesterForEdit(
        tx,
        input.semesterId,
        input.seriesCode,
        input.expectedVersion,
      );
      const data = await loadSemesterDataFromTx(tx, input.semesterId);
      const issue = labFinalIssue(labFinalOptions(data), input.plan);
      if (issue) throw new ActionError(issue);
      const { finals, viva } = input.plan;
      await tx
        .update(semesters)
        .set({
          labFinals: {
            finals: finals.map(({ courseId, group, slot }) => ({
              courseId,
              group,
              slot,
            })),
            viva: viva
              ? {
                  date: viva.date,
                  first: viva.first,
                  second: viva.second,
                  room: viva.room.trim(),
                }
              : null,
          },
          version: sql`${semesters.version} + 1`,
          updatedAt: new Date(),
        })
        .where(eq(semesters.id, input.semesterId));
    });
  });
}

export async function saveFinalExamAction(input: {
  id?: string;
  semesterId: string;
  seriesCode: string;
  courseId: string;
  examDate: string;
  startTime: string;
  endTime: string;
  room: string | null;
  syllabus?: string | null;
  expectedVersion: number;
}): Promise<ActionResult<{ id: string }>> {
  return runAction(async (access) => {
    requireAdmin(access);
    if (!isDateString(String(input.examDate ?? ""))) {
      throw new ActionError("Enter a valid final exam date.");
    }
    const start = normalizeTime(input.startTime);
    const end = normalizeTime(input.endTime);
    if (!start || !end || !isTimeString(start) || !isTimeString(end)) {
      throw new ActionError("Enter valid final exam start and end times.");
    }
    if (timeToMinutes(end) <= timeToMinutes(start)) {
      throw new ActionError(
        "Final exam end time must be after the start time.",
      );
    }
    const room = optionalText(input.room, 80);
    const db = getScheduleDb();
    const savedId = await db.transaction(async (tx) => {
      await lockSeries(tx, input.seriesCode);
      await getSemesterForEdit(
        tx,
        input.semesterId,
        input.seriesCode,
        input.expectedVersion,
      );
      const course = await getCourseForSemester(
        tx,
        input.courseId,
        input.semesterId,
      );
      if (course.type !== "theory")
        throw new ActionError(
          "Semester exams are only available for theory courses.",
        );

      let existingId: string | null = null;
      if (input.id) {
        const [existing] = await tx
          .select()
          .from(finalExams)
          .where(eq(finalExams.id, input.id))
          .limit(1);
        if (!existing) throw new ActionError("That final exam was not found.");
        await getCourseForSemester(tx, existing.courseId, input.semesterId);
        if (existing.courseId !== input.courseId)
          throw new ActionError("This exam belongs to another course.");
        existingId = existing.id;
      } else {
        const [existingForCourse] = await tx
          .select()
          .from(finalExams)
          .where(eq(finalExams.courseId, input.courseId))
          .limit(1);
        if (existingForCourse)
          throw new ActionError(
            "This course already has an exam. Open it to edit the details.",
          );
      }

      await assertNoAssessmentOverlap(tx, input.semesterId, {
        date: input.examDate,
        startTime: start,
        endTime: end,
        kind: "final",
        excludeFinalId: existingId ?? undefined,
      });

      if (existingId) {
        await tx
          .update(finalExams)
          .set({
            courseId: input.courseId,
            examDate: input.examDate,
            published: true,
            startTime: start,
            endTime: end,
            room,
            version: sql`${finalExams.version} + 1`,
            updatedAt: new Date(),
          })
          .where(eq(finalExams.id, existingId));
        await bumpSemesterVersion(tx, input.semesterId);
        return existingId;
      }

      const [created] = await tx
        .insert(finalExams)
        .values({
          courseId: input.courseId,
          examDate: input.examDate,
          published: true,
          startTime: start,
          endTime: end,
          room,
        })
        .returning({ id: finalExams.id });
      await bumpSemesterVersion(tx, input.semesterId);
      return created.id;
    });
    return { id: savedId };
  });
}

export async function deleteFinalExamAction(input: {
  id: string;
  semesterId: string;
  seriesCode: string;
  expectedVersion: number;
}): Promise<ActionResult> {
  return runAction(async (access) => {
    requireAdmin(access);
    const db = getScheduleDb();
    await db.transaction(async (tx) => {
      await lockSeries(tx, input.seriesCode);
      await getSemesterForEdit(
        tx,
        input.semesterId,
        input.seriesCode,
        input.expectedVersion,
      );
      const [exam] = await tx
        .select()
        .from(finalExams)
        .where(eq(finalExams.id, input.id))
        .limit(1);
      if (!exam) throw new ActionError("That final exam was not found.");
      await getCourseForSemester(tx, exam.courseId, input.semesterId);
      const [saved] = await tx
        .select({ id: privateFinalResults.finalExamId })
        .from(privateFinalResults)
        .where(eq(privateFinalResults.finalExamId, exam.id))
        .limit(1);
      if (saved)
        throw new ActionError(
          "This exam has saved student marks and cannot be deleted.",
        );
      await tx.delete(finalExams).where(eq(finalExams.id, exam.id));
      await bumpSemesterVersion(tx, input.semesterId);
    });
    return undefined;
  });
}

/* ─────────────────────────── Private result actions ────────────────────────── */

export async function savePrivateResultAction(input: {
  kind: "test" | "final";
  assessmentId: string;
  state: "score" | "absent";
  score: string | null;
  expectedVersion: number;
}): Promise<ActionResult<{ version: number }>> {
  return runAction(async (access) => {
    if (input.state !== "score" && input.state !== "absent") {
      throw new ActionError("Choose a score or Absent.");
    }
    if (input.kind !== "test" && input.kind !== "final")
      throw new ActionError("Invalid assessment.");
    const final = input.kind === "final";
    let scoreCents: number | null = null;
    if (input.state === "score") {
      const parsed = parseScoreToCents(
        String(input.score ?? ""),
        final ? 9999.99 : 20,
      );
      if (parsed === null) {
        throw new ActionError(
          final
            ? "Enter a non-negative mark with up to four digits and two decimal places."
            : "Enter a score from 0 to 20 with up to two decimal places, or mark the test Absent.",
        );
      }
      scoreCents = parsed;
    }

    const db = getScheduleDb();
    const version = await db.transaction(async (tx) => {
      await tx.execute(
        sql`select pg_advisory_xact_lock(hashtext(${`result:${access.studentId}:${input.assessmentId}`}))`,
      );

      const assessment = final ? finalExams : classTests;
      const [row] = await tx
        .select({
          semester: semesters,
          published: assessment.published,
          cancelled: final
            ? sql<boolean>`false`
            : eq(classTests.state, "cancelled"),
        })
        .from(assessment)
        .innerJoin(courses, eq(courses.id, assessment.courseId))
        .innerJoin(semesters, eq(semesters.id, courses.semesterId))
        .where(eq(assessment.id, input.assessmentId))
        .limit(1)
        .for("share");
      if (
        !row ||
        row.semester.seriesCode !== access.ownSeries ||
        (!row.published &&
          !(final
            ? row.semester.finalsPublishedAt
            : row.semester.testsPublishedAt))
      )
        throw new ActionError("That assessment is unavailable.");
      if (row.semester.state !== "active")
        throw new ActionError(
          "Results can only be saved for the active semester.",
        );
      if (row.cancelled)
        throw new ActionError("Cancelled tests do not accept marks.");
      const table = final ? privateFinalResults : privateResults;
      const idColumn = final
        ? privateFinalResults.finalExamId
        : privateResults.classTestId;
      const where = and(
        eq(table.clerkUserId, access.studentId),
        eq(idColumn, input.assessmentId),
      );
      const [existing] = await tx
        .select({ version: table.version })
        .from(table)
        .where(where)
        .limit(1);
      const current = existing?.version ?? 0;
      if (current !== input.expectedVersion)
        throw new ActionError(
          "Your marks changed elsewhere. Reload before saving again.",
          true,
        );
      const values = {
        clerkUserId: access.studentId,
        state: input.state,
        score:
          scoreCents === null ? null : roundedScoreCentsToNumeric(scoreCents),
        version: current + 1,
        updatedAt: new Date(),
      };
      if (existing) await tx.update(table).set(values).where(where);
      else if (final)
        await tx
          .insert(privateFinalResults)
          .values({ ...values, finalExamId: input.assessmentId });
      else
        await tx
          .insert(privateResults)
          .values({ ...values, classTestId: input.assessmentId });
      return values.version;
    });
    return { version };
  });
}

export async function updateTopicsAction(input: {
  seriesCode: string;
  semesterId: string;
  expectedVersion: number;
  courseId: string;
  keys: string[];
  teacherId?: string | null;
  status?: TopicStatus;
}): Promise<ActionResult> {
  return runAction(async (access) => {
    requireContentEditor(access, input.seriesCode);
    const { courseId, teacherId, status, keys } = input;
    if (
      (status === undefined && teacherId === undefined) ||
      (status !== undefined && !statuses.includes(status))
    )
      throw new ActionError("Choose a valid topic update.");
    await getScheduleDb().transaction(async (tx) => {
      await lockSeries(tx, input.seriesCode);
      const semester = await getSemesterForEdit(
        tx,
        input.semesterId,
        input.seriesCode,
        input.expectedVersion,
      );
      const options = await tx
        .select()
        .from(semesters)
        .where(eq(semesters.seriesCode, input.seriesCode))
        .orderBy(desc(semesters.firstTeachingDate));
      const current =
        options.find((s) => s.state === "active") ??
        options.find((s) => s.state === "draft");
      if (current?.id !== semester.id)
        throw new ActionError("Only the current semester can be changed.");
      const course = await getCourseForSemester(tx, courseId, semester.id);
      if (teacherId != null) await getTeacherForCourse(tx, teacherId, courseId);
      const valid = new Set(
        splitSyllabus(course.syllabus).flatMap((c) =>
          c.topics.map((t) => t.key),
        ),
      );
      if (
        !Array.isArray(keys) ||
        !keys.length ||
        keys.length > valid.size ||
        keys.some((k) => !valid.has(k))
      )
        throw new ActionError("Reload to see the latest syllabus.");
      if (teacherId !== undefined) {
        const selected = new Set(keys);
        const linked = await tx
          .select({
            title: lectureSlides.title,
            teacher: lectureSlides.teacherAssignmentId,
            keys: lectureSlides.topicKeys,
          })
          .from(lectureSlides)
          .where(eq(lectureSlides.courseId, courseId));
        const conflict = linked.find(
          (slide) =>
            slide.teacher !== teacherId &&
            slide.keys.some((key) => selected.has(key)),
        );
        if (conflict)
          throw new ActionError(
            "Remove the selected topics from “" +
              conflict.title +
              "” before changing their teacher.",
          );
      }
      if (status && status !== "Taught") {
        const selected = new Set(keys);
        const slides = await tx
          .select({ id: lectureSlides.id, keys: lectureSlides.taughtTopicKeys })
          .from(lectureSlides)
          .where(eq(lectureSlides.courseId, courseId));
        for (const slide of slides) {
          const remaining = slide.keys.filter((key) => !selected.has(key));
          if (remaining.length !== slide.keys.length)
            await tx
              .update(lectureSlides)
              .set({
                taughtTopicKeys: remaining,
                updatedAt: new Date(),
                version: sql`${lectureSlides.version} + 1`,
              })
              .where(eq(lectureSlides.id, slide.id));
        }
      }
      await tx
        .insert(topicProgress)
        .values(
          keys.map((topicKey) => ({ courseId, topicKey, teacherId, status })),
        )
        .onConflictDoUpdate({
          target: [topicProgress.courseId, topicProgress.topicKey],
          set: { teacherId, status },
        });
      await bumpSemesterVersion(tx, semester.id);
    });
    return undefined;
  });
}

export async function changeVacationAction(input: {
  seriesCode: string;
  semesterId: string;
  expectedVersion: number;
  start: string;
  end: string;
  name: string;
  originalStart?: string;
  remove?: boolean;
}): Promise<ActionResult> {
  return runAction(async (access) => {
    requireEditor(access, input.seriesCode);
    const { start, end } = input;
    if (!isDateString(start) || !isDateString(end) || end < start)
      throw new ActionError("Choose a valid vacation date range.");
    const name = requireText(input.name, "Vacation name", 80);
    await getScheduleDb().transaction(async (tx) => {
      await lockSeries(tx, input.seriesCode);
      const semester = await getSemesterForEdit(
        tx,
        input.semesterId,
        input.seriesCode,
        input.expectedVersion,
      );
      let vacations = semester.vacations;
      if (input.remove || input.originalStart !== undefined) {
        const original = vacations.find((v) =>
          input.remove
            ? v.start === start && v.end === end
            : v.start === input.originalStart,
        );
        if (!original)
          throw new ActionError(
            "Vacation no longer exists. Refresh the calendar.",
          );
        vacations = vacations.filter((v) => v !== original);
      }
      if (!input.remove) {
        if (vacations.some((v) => v.start <= end && start <= v.end))
          throw new ActionError(
            "A vacation already covers part of that range.",
          );
        vacations = [...vacations, { start, end, name }].sort((a, b) =>
          a.start.localeCompare(b.start),
        );
      }
      await tx
        .update(semesters)
        .set({ vacations })
        .where(eq(semesters.id, semester.id));
      await bumpSemesterVersion(tx, semester.id);
    });
    return undefined;
  });
}

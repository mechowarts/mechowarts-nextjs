import "server-only";
import { chronologicalTests } from "./class-tests";

import { and, asc, desc, eq, inArray, ne, type SQLWrapper } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { cache } from "react";

import { getScheduleDb } from "@/db";
import {
  calendarChanges,
  classTests,
  courses,
  finalExams,
  attendance,
  privateResults,
  privateFinalResults,
  teachers,
  semesters,
  series,
  teacherAssignments,
  weeklyMeetings,
  lectureSlides,
  privateSlideProgress,
  privateTopicProgress,
  topicProgress,
} from "@/db/schema";

import faculty from "@/data/ruet-faculty.json";
import { numericStringToCents } from "./average";
import {
  classTestTimeRange,
  dayNameForDate,
  normalizeTime,
  periodEndTime,
  periodStartTime,
} from "./dates";
import { splitSyllabus } from "./syllabus";
import { mergeClassProgress } from "./topics";
import type {
  BusySlot,
  CalendarChangeAction,
  ClassTestState,
  CourseType,
  SemesterData,
  SemesterOption,
  LectureSlideView,
  SemesterState,
  SeriesOption,
} from "./types";
import { seriesLabel } from "./config";
import { shownNames } from "./teachers";

const photos = new Map(faculty.map((p) => [p.profile, p.photo]));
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
    labFinals: row.labFinals,
    vacations: row.vacations,
    targetTeachingWeeks: row.targetTeachingWeeks,
    state: row.state as SemesterState,
    routinePublishedAt: toIso(row.routinePublishedAt),
    testsPublishedAt: toIso(row.testsPublishedAt),
    finalsPublishedAt: toIso(row.finalsPublishedAt),
    version: row.version,
  };
}

export const getSemesterRows = cache(async (seriesCode: string) => {
  const db = getScheduleDb();
  return db
    .select()
    .from(semesters)
    .where(eq(semesters.seriesCode, seriesCode));
});

/**
 * Starts loading a series' semesters while access is still being checked. The
 * rows stay on the server until `getSemesterOptions` reads them for a series
 * the account is allowed to open.
 */
export function preloadSemesters(seriesCode: string | null | undefined) {
  if (seriesCode && /^\d{2}$/.test(seriesCode))
    void getSemesterRows(seriesCode).catch(() => {});
}

/** Course ids, or a subquery selecting them so related rows load in parallel. */
export type CourseIds = string[] | SQLWrapper;

export function semesterCourseIds(
  semesterId: string,
  course?: { code: string; type: CourseType },
) {
  return getScheduleDb()
    .select({ id: courses.id })
    .from(courses)
    .where(
      and(
        eq(courses.semesterId, semesterId),
        course && eq(courses.code, course.code),
        course && eq(courses.type, course.type),
      ),
    );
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

export async function getCourseTeachers(courseIds: CourseIds) {
  if (Array.isArray(courseIds) && !courseIds.length) return [];
  const rows = await getScheduleDb()
    .select({
      id: teacherAssignments.id,
      courseId: teacherAssignments.courseId,
      name: teacherAssignments.teacherName,
      fullName: teachers.fullName,
      profile: teachers.ruetProfile,
    })
    .from(teacherAssignments)
    .leftJoin(teachers, eq(teachers.name, teacherAssignments.teacherName))
    .where(inArray(teacherAssignments.courseId, courseIds))
    .orderBy(asc(teacherAssignments.teacherName));
  return rows.map(({ name, fullName, profile, ...assignment }) => ({
    ...assignment,
    ...shownNames(name, fullName),
    photo: photos.get(profile ?? ""),
  }));
}
export async function getClassProgress(courseIds: CourseIds) {
  const db = getScheduleDb();
  const [manual, coverage] = await Promise.all([
    db
      .select()
      .from(topicProgress)
      .where(inArray(topicProgress.courseId, courseIds)),
    db
      .select({
        courseId: lectureSlides.courseId,
        keys: lectureSlides.taughtTopicKeys,
      })
      .from(lectureSlides)
      .where(inArray(lectureSlides.courseId, courseIds)),
  ]);
  return mergeClassProgress(manual, coverage);
}

export async function getTopicStudy(courseIds: CourseIds, userId: string) {
  const rows = await getScheduleDb()
    .select({
      key: privateTopicProgress.topicKey,
      status: privateTopicProgress.status,
    })
    .from(privateTopicProgress)
    .where(
      and(
        eq(privateTopicProgress.userId, userId),
        inArray(privateTopicProgress.courseId, courseIds),
      ),
    );
  return new Map(rows.map((row) => [row.key, row.status]));
}

/** Learned topics by course. The same topic key can appear in two courses. */
export async function getLearnedTopics(courseIds: CourseIds, userId: string) {
  const rows = await getScheduleDb()
    .select({
      courseId: privateTopicProgress.courseId,
      key: privateTopicProgress.topicKey,
    })
    .from(privateTopicProgress)
    .where(
      and(
        eq(privateTopicProgress.userId, userId),
        eq(privateTopicProgress.status, "Learned"),
        inArray(privateTopicProgress.courseId, courseIds),
      ),
    );
  const learned = new Map<string, Set<string>>();
  for (const { courseId, key } of rows) {
    const keys = learned.get(courseId) ?? new Set<string>();
    learned.set(courseId, keys.add(key));
  }
  return learned;
}

export async function getLectureSlides(
  courseIds: CourseIds,
  userId: string | null,
): Promise<LectureSlideView[]> {
  if (Array.isArray(courseIds) && !courseIds.length) return [];
  const db = getScheduleDb();
  const [rows, personal] = await Promise.all([
    db
      .select()
      .from(lectureSlides)
      .where(inArray(lectureSlides.courseId, courseIds))
      .orderBy(asc(lectureSlides.courseId), asc(lectureSlides.sortOrder)),
    userId
      ? db
          .select({
            slideId: privateSlideProgress.slideId,
            status: privateSlideProgress.status,
          })
          .from(privateSlideProgress)
          .innerJoin(
            lectureSlides,
            eq(lectureSlides.id, privateSlideProgress.slideId),
          )
          .where(
            and(
              eq(privateSlideProgress.userId, userId),
              inArray(lectureSlides.courseId, courseIds),
            ),
          )
      : [],
  ]);
  const study = new Map(personal.map((row) => [row.slideId, row.status]));
  return rows.map((row) => ({
    id: row.id,
    courseId: row.courseId,
    teacherAssignmentId: row.teacherAssignmentId,
    title: row.title,
    driveUrl: row.driveUrl,
    taughtTopicKeys: row.taughtTopicKeys,
    taughtWithoutTopics: row.taughtWithoutTopics,
    studyStatus: userId ? (study.get(row.id) ?? null) : undefined,
    topicKeys: row.topicKeys ?? [],
    sortOrder: row.sortOrder,
    version: row.version,
  }));
}
export async function loadSemesterData(
  semester: SemesterOption,
  resultsUserId: string | null,
  routineOnly = false,
  includeFinals = false,
  includeTestResources = false,
): Promise<SemesterData> {
  const db = getScheduleDb();
  const semesterId = semester.id;
  // Every query selects its courses with the same subquery, so the whole
  // semester loads in one round trip instead of three.
  const courseIds = semesterCourseIds(semesterId);
  const [
    courseRows,
    teacherRows,
    meetingRows,
    changeRows,
    testRows,
    finalRows,
    assignments,
    slides,
    attendanceRows,
    finalMarks,
    resultRows,
  ] = await Promise.all([
    db
      .select()
      .from(courses)
      .where(eq(courses.semesterId, semesterId))
      .orderBy(asc(courses.code)),
    getCourseTeachers(courseIds),
    db
      .select()
      .from(weeklyMeetings)
      .where(inArray(weeklyMeetings.courseId, courseIds)),
    db
      .select()
      .from(calendarChanges)
      .where(eq(calendarChanges.semesterId, semesterId))
      .orderBy(desc(calendarChanges.createdAt)),

    db
      .select()
      .from(classTests)
      .where(inArray(classTests.courseId, courseIds))
      .orderBy(asc(classTests.slotNumber)),

    !routineOnly || includeFinals
      ? db
          .select()
          .from(finalExams)
          .where(inArray(finalExams.courseId, courseIds))
          .orderBy(asc(finalExams.examDate))
      : [],
    includeTestResources
      ? db
          .select({
            teacherId: topicProgress.teacherId,
            topicKey: topicProgress.topicKey,
          })
          .from(topicProgress)
          .where(inArray(topicProgress.courseId, courseIds))
      : [],
    includeTestResources ? getLectureSlides(courseIds, null) : [],
    routineOnly && resultsUserId
      ? db
          .select({
            courseId: attendance.courseId,
            occurrence: attendance.occurrence,
            present: attendance.present,
          })
          .from(attendance)
          .where(
            and(
              eq(attendance.userId, resultsUserId),
              inArray(attendance.courseId, courseIds),
            ),
          )
      : [],
    !routineOnly && resultsUserId
      ? db
          .select()
          .from(privateFinalResults)
          .where(
            and(
              eq(privateFinalResults.clerkUserId, resultsUserId),
              inArray(
                privateFinalResults.finalExamId,
                db
                  .select({ id: finalExams.id })
                  .from(finalExams)
                  .where(inArray(finalExams.courseId, courseIds)),
              ),
            ),
          )
      : [],
    resultsUserId
      ? db
          .select()
          .from(privateResults)
          .where(
            and(
              eq(privateResults.clerkUserId, resultsUserId),
              inArray(
                privateResults.classTestId,
                db
                  .select({ id: classTests.id })
                  .from(classTests)
                  .where(inArray(classTests.courseId, courseIds)),
              ),
            ),
          )
      : [],
  ]);
  const marksByExam = new Map(
    finalMarks.map((r) => [
      r.finalExamId,
      {
        state: r.state,
        scoreCents: numericStringToCents(r.score),
        version: r.version,
      },
    ]),
  );
  const courseViews = courseRows.map((course) => ({
    id: course.id,
    code: course.code,
    title: course.title,
    type: course.type as CourseType,
    credits: course.credits,
    labSwitchAfterWeek: course.labSwitchAfterWeek,
    contact: course.contact,
    syllabus: routineOnly ? undefined : course.syllabus,
    chapters: splitSyllabus(course.syllabus ?? null),
    teachers: teacherRows
      .filter((teacher) => teacher.courseId === course.id)
      .map((teacher) => ({
        id: teacher.id,
        courseId: teacher.courseId,
        teacherName: teacher.teacherName,
        shortName: teacher.shortName,
        photo: teacher.photo,
        topicKeys: assignments
          .filter((row) => row.teacherId === teacher.id)
          .map((row) => row.topicKey),
        slides: slides
          .filter((row) => row.teacherAssignmentId === teacher.id)
          .map(({ id, title, driveUrl, topicKeys }) => ({
            id,
            title,
            driveUrl,
            topicKeys,
          })),
      })),
  }));

  // A test keeps the names of its topics, also of those that are gone. Only
  // what is still in the syllabus shows.
  const topicNames = new Map(
    courseViews.flatMap((course) =>
      course.chapters.flatMap(({ topics }) =>
        topics.map(({ key, text }) => [course.id + key, text] as const),
      ),
    ),
  );
  const testTopics = ({
    courseId,
    topicKeys: keys,
    topics,
  }: (typeof testRows)[number]) =>
    keys?.length
      ? keys
          .flatMap((key) => topicNames.get(courseId + key) ?? [])
          .join("; ") || null
      : topics;

  const data: SemesterData = {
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
      published: row.published,
      plannedDay: row.plannedDay,
      plannedWeek: row.plannedWeek,
      confirmedDate: row.confirmedDate,
      periodStart: row.periodStart,
      periodCount: row.periodCount,
      customStartTime: normalizeTime(row.customStartTime),
      customEndTime: normalizeTime(row.customEndTime),
      room: row.room,
      topics: testTopics(row),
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
      published: row.published,
      result: marksByExam.get(row.id) ?? null,
      startTime: normalizeTime(row.startTime) ?? "00:00",
      endTime: normalizeTime(row.endTime) ?? "00:00",
      room: row.room,
      syllabus: row.syllabus,
      version: row.version,
    })),
    attendance: attendanceRows,
    results: resultRows.map((row) => ({
      classTestId: row.classTestId,
      state: row.state === "absent" ? "absent" : "score",
      scoreCents:
        row.state === "absent" ? null : numericStringToCents(row.score),
      version: row.version,
    })),
  };
  return { ...data, classTests: chronologicalTests(data) };
}

/** The class tests and exams of a semester that somebody saved a mark for. */
export async function getMarked(semesterId: string) {
  const db = getScheduleDb();
  const rows = await db
    .select({ id: privateResults.classTestId })
    .from(privateResults)
    .innerJoin(classTests, eq(classTests.id, privateResults.classTestId))
    .where(inArray(classTests.courseId, semesterCourseIds(semesterId)))
    .union(
      db
        .select({ id: privateFinalResults.finalExamId })
        .from(privateFinalResults)
        .innerJoin(
          finalExams,
          eq(finalExams.id, privateFinalResults.finalExamId),
        )
        .where(inArray(finalExams.courseId, semesterCourseIds(semesterId))),
    );
  return new Set(rows.map(({ id }) => id));
}

/** When the other series have their teachers and rooms, to warn about. */
export async function getBusyElsewhere(
  seriesCode: string,
): Promise<BusySlot[]> {
  const db = getScheduleDb();
  const second = alias(teacherAssignments, "second_teacher");
  const secondTeacher = alias(teachers, "second_teacher_name");
  const others = and(
    eq(semesters.state, "active"),
    ne(semesters.seriesCode, seriesCode),
  );
  const [classes, tests] = await Promise.all([
    db
      .select({
        series: semesters.seriesCode,
        code: courses.code,
        teacher: { name: teachers.name, fullName: teachers.fullName },
        second: { name: secondTeacher.name, fullName: secondTeacher.fullName },
        room: weeklyMeetings.room,
        day: weeklyMeetings.day,
        firstPeriod: weeklyMeetings.firstPeriod,
        periodCount: weeklyMeetings.periodCount,
      })
      .from(weeklyMeetings)
      .innerJoin(courses, eq(courses.id, weeklyMeetings.courseId))
      .innerJoin(semesters, eq(semesters.id, courses.semesterId))
      .innerJoin(
        teacherAssignments,
        eq(teacherAssignments.id, weeklyMeetings.teacherAssignmentId),
      )
      .innerJoin(teachers, eq(teachers.name, teacherAssignments.teacherName))
      .leftJoin(second, eq(second.id, weeklyMeetings.secondTeacherAssignmentId))
      .leftJoin(secondTeacher, eq(secondTeacher.name, second.teacherName))
      .where(others),
    db
      .select({
        series: semesters.seriesCode,
        code: courses.code,
        teacher: { name: teachers.name, fullName: teachers.fullName },
        test: classTests,
      })
      .from(classTests)
      .innerJoin(courses, eq(courses.id, classTests.courseId))
      .innerJoin(semesters, eq(semesters.id, courses.semesterId))
      .innerJoin(
        teacherAssignments,
        eq(teacherAssignments.id, classTests.teacherAssignmentId),
      )
      .innerJoin(teachers, eq(teachers.name, teacherAssignments.teacherName))
      .where(and(others, eq(classTests.state, "confirmed"))),
  ]);
  const shown = ({
    name,
    fullName,
  }: {
    name: string;
    fullName: string | null;
  }) => shownNames(name, fullName).teacherName;
  return [
    ...classes.map((row) => ({
      what: `${row.code} of ${row.series} Series`,
      teachers: [row.teacher, row.second ?? []].flat().map(shown),
      room: row.room,
      day: row.day,
      start: periodStartTime(row.firstPeriod),
      end: periodEndTime(row.firstPeriod, row.periodCount),
    })),
    ...tests.flatMap(({ series, code, teacher, test }) => {
      const times = classTestTimeRange(test);
      if (!times || !test.confirmedDate) return [];
      return {
        what: `The class test in ${code} of ${series} Series`,
        teachers: [shown(teacher)],
        room: test.room,
        day: dayNameForDate(test.confirmedDate),
        date: test.confirmedDate,
        start: times.startTime,
        end: times.endTime,
      };
    }),
  ];
}

export async function listSeriesOptions(): Promise<SeriesOption[]> {
  const db = getScheduleDb();
  const rows = await db.select().from(series).orderBy(asc(series.code));
  return rows.map((row) => ({ code: row.code, label: seriesLabel(row.code) }));
}

import { computeCourseAverage } from "./average";
import {
  DAY_OFFSETS,
  classTestTimeRange,
  formatDateLabel,
  formatTimeRange,
  utcMilliseconds,
} from "./dates";
import type {
  AssessmentItemView,
  ClassTestView,
  ExamViewData,
  MarksCourseGroup,
  PrivateResultView,
  SemesterData,
  TentativeWeekGroup,
  TestItemView,
} from "./types";

export function testDetails(
  test: Pick<ClassTestView, "topics" | "slideCount">,
) {
  const parts: string[] = [];
  if (test.topics) parts.push(test.topics);
  if (test.slideCount != null) {
    parts.push(
      test.slideCount +
        (test.slideCount === 1 ? " slide" : " slides") +
        " to study",
    );
  }
  return parts.length ? parts.join(" · ") : null;
}

export function currentDhakaNowMs() {
  return Date.now();
}

export function buildExamViewNow(data: SemesterData) {
  return buildExamView(data, currentDhakaNowMs());
}

export function buildExamView(data: SemesterData, nowMs: number): ExamViewData {
  const courseById = new Map(data.courses.map((c) => [c.id, c]));
  const teacherById = new Map<string, string>();
  for (const course of data.courses) {
    for (const teacher of course.teachers) {
      teacherById.set(teacher.id, teacher.teacherName);
    }
  }
  const resultByTest = new Map<string, PrivateResultView>();
  for (const result of data.results) {
    resultByTest.set(result.classTestId, result);
  }

  const mapTest = (test: ClassTestView): TestItemView => {
    const course = courseById.get(test.courseId);
    const range = classTestTimeRange(test);
    const confirmed = test.state === "confirmed" && test.confirmedDate;
    return {
      id: test.id,
      courseId: test.courseId,
      courseCode: course?.code ?? "Course",
      courseTitle: course?.title ?? "Course",
      teacherName:
        teacherById.get(test.teacherAssignmentId) ?? "Teacher not set",
      teacherAssignmentId: test.teacherAssignmentId,
      teacherPhoto: course?.teachers.find(
        (t) => t.id === test.teacherAssignmentId,
      )?.photo,
      slotNumber: test.slotNumber,
      plannedWeek: test.plannedWeek,
      plannedDay: test.plannedDay,
      confirmedDate: test.confirmedDate,
      dateLabel:
        confirmed && test.confirmedDate
          ? formatDateLabel(test.confirmedDate)
          : null,
      timeLabel: range ? formatTimeRange(range.startTime, range.endTime) : null,
      room: test.room,
      topics: test.topics,
      topicKeys: test.topicKeys ?? [],
      slideCount: test.slideCount ?? null,
      state: test.state,
      cancellationNotice: test.cancellationNotice,
      version: test.version,
      result: resultByTest.get(test.id) ?? null,
    };
  };

  const mappedTests = data.classTests.map(mapTest);
  const upcoming: AssessmentItemView[] = [];
  const past: AssessmentItemView[] = [];

  for (const exam of data.finalExams) {
    const course = courseById.get(exam.courseId);
    const startMs = utcMilliseconds(exam.examDate, exam.startTime);
    const endMs = utcMilliseconds(exam.examDate, exam.endTime);
    const item: AssessmentItemView = {
      id: exam.id,
      kind: "final",
      courseId: exam.courseId,
      courseCode: course?.code ?? "Course",
      courseTitle: course?.title ?? "Course",
      teacherName: null,
      date: exam.examDate,
      dateLabel: formatDateLabel(exam.examDate),
      timeLabel: formatTimeRange(exam.startTime, exam.endTime),
      startTime: exam.startTime,
      endTime: exam.endTime,
      startMs,
      endMs,
      room: exam.room,
      details: exam.syllabus,
    };
    if (nowMs > endMs) past.push(item);
    else upcoming.push(item);
  }

  for (const test of data.classTests) {
    if (test.state !== "confirmed" || !test.confirmedDate) continue;
    const range = classTestTimeRange(test);
    const course = courseById.get(test.courseId);
    if (!range || !course) continue;
    const startMs = utcMilliseconds(test.confirmedDate, range.startTime);
    const endMs = utcMilliseconds(test.confirmedDate, range.endTime);
    const item: AssessmentItemView = {
      id: test.id,
      kind: "test",
      courseId: test.courseId,
      courseCode: course.code,
      courseTitle: course.title,
      teacherName:
        teacherById.get(test.teacherAssignmentId) ?? "Teacher not set",
      date: test.confirmedDate,
      dateLabel: formatDateLabel(test.confirmedDate),
      timeLabel: formatTimeRange(range.startTime, range.endTime),
      startTime: range.startTime,
      endTime: range.endTime,
      startMs,
      endMs,
      room: test.room,
      details: testDetails(test),
    };
    if (nowMs > endMs) past.push(item);
    else upcoming.push(item);
  }

  upcoming.sort(
    (a, b) => a.startMs - b.startMs || a.courseCode.localeCompare(b.courseCode),
  );
  past.sort((a, b) => b.endMs - a.endMs);

  const tentative = mappedTests.filter((test) => test.state === "planned");
  const tentativeByWeek = new Map<number | null, TestItemView[]>();
  for (const test of tentative) {
    const key = test.plannedWeek ?? null;
    const list = tentativeByWeek.get(key) ?? [];
    list.push(test);
    tentativeByWeek.set(key, list);
  }
  const tentativeGroups: TentativeWeekGroup[] = [...tentativeByWeek.entries()]
    .sort(([a], [b]) => {
      if (a === null) return 1;
      if (b === null) return -1;
      return a - b;
    })
    .map(([week, tests]) => ({
      week,
      label: week === null ? "Teaching week not set" : `Teaching week ${week}`,
      tests: tests.sort(
        (a, b) =>
          (a.plannedDay ? DAY_OFFSETS[a.plannedDay] : 7) -
            (b.plannedDay ? DAY_OFFSETS[b.plannedDay] : 7) ||
          a.courseCode.localeCompare(b.courseCode) ||
          a.teacherName.localeCompare(b.teacherName) ||
          a.slotNumber - b.slotNumber,
      ),
    }));

  const cancelledTests = mappedTests
    .filter((test) => test.state === "cancelled")
    .sort(
      (a, b) =>
        a.courseCode.localeCompare(b.courseCode) ||
        a.teacherName.localeCompare(b.teacherName) ||
        a.slotNumber - b.slotNumber,
    );

  const markGroups: MarksCourseGroup[] = [];
  for (const course of [...data.courses].sort((a, b) =>
    a.code.localeCompare(b.code),
  )) {
    const courseTests = mappedTests
      .filter((test) => test.courseId === course.id)
      .sort(
        (a, b) =>
          a.teacherName.localeCompare(b.teacherName) ||
          a.slotNumber - b.slotNumber,
      );
    if (courseTests.length === 0) continue;
    const activeTests = courseTests.filter(
      (test) => test.state !== "cancelled",
    );
    const cancelledForCourse = courseTests.filter(
      (test) => test.state === "cancelled",
    );
    const average = computeCourseAverage(
      activeTests.map((test) => test.id),
      data.results,
    );
    markGroups.push({
      courseId: course.id,
      courseCode: course.code,
      courseTitle: course.title,
      tests: activeTests,
      cancelledTests: cancelledForCourse,
      average,
    });
  }

  return {
    upcoming,
    past,
    tentativeGroups,
    cancelledTests,
    markGroups,
    serverNowMs: nowMs,
  };
}

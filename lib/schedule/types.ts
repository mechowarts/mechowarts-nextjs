import type { Chapter } from "./topics";

export type LabGroup = "pending" | "first" | "second";
export type ScheduleDayName = "Sat" | "Sun" | "Mon" | "Tue" | "Wed";
export type SemesterState = "draft" | "active" | "archived";
export type CourseType = "theory" | "lab";
export type ClassTestState = "planned" | "confirmed" | "cancelled";
export type CalendarChangeAction = "add" | "remove";
export type ResultState = "score" | "absent";

export interface SeriesOption {
  code: string;
  label: string;
}

export type Vacation = { name: string; start: string; end: string };
export type LabFinal = {
  courseId: string;
  group: "first" | "second";
  slot: string;
};
export type LabViva = {
  date: string;
  first: string;
  second: string;
  room: string;
};
export type LabFinals = { finals: LabFinal[]; viva: LabViva | null };
export interface SemesterOption {
  labFinals?: LabFinals | null;
  vacations?: Vacation[];
  id: string;
  seriesCode: string;
  level: string;
  academicSession: string;
  firstTeachingDate: string;
  targetTeachingWeeks: number;
  state: SemesterState;
  routinePublishedAt: string | null;
  testsPublishedAt: string | null;
  finalsPublishedAt: string | null;
  version: number;
}

export interface TeacherView {
  topicKeys?: string[];
  slides?: Pick<LectureSlideView, "id" | "title" | "topicKeys" | "driveUrl">[];
  photo?: string;
  id: string;
  courseId: string;
  /** The full name, when the directory has it. */
  teacherName: string;
  /** Their letters on the timetable, such as "FRB", for a narrow grid. */
  shortName?: string;
}

export interface CourseView {
  id: string;
  code: string;
  title: string;
  type: CourseType;
  syllabus?: string | null;
  credits?: string | null;
  labSwitchAfterWeek?: number | null;
  contact?: string | null;
  teachers: TeacherView[];
  chapters?: Chapter[];
}

export interface WeeklyMeetingView {
  secondTeacherAssignmentId?: string | null;
  switchWeek?: number | null;
  id: string;
  courseId: string;
  teacherAssignmentId: string;
  labGroup?: LabGroup | null;
  day: ScheduleDayName;
  firstPeriod: number;
  periodCount: number;
  room: string;
}

export interface CalendarChangeView {
  originalDate?: string | null;
  replacesMeetingId?: string | null;
  secondTeacherAssignmentId?: string | null;
  id: string;
  targetDate: string | null;
  weekStartDate: string | null;
  action: CalendarChangeAction;
  weeklyMeetingId: string | null;
  courseId: string | null;
  teacherAssignmentId: string | null;
  labGroup?: LabGroup | null;
  day: ScheduleDayName | null;
  firstPeriod: number | null;
  periodCount: number | null;
  room: string | null;
}

export interface ClassTestView {
  slideIds?: string[];
  published?: boolean;
  id: string;
  courseId: string;
  teacherAssignmentId: string;
  slotNumber: number;
  plannedDay?: ScheduleDayName | null;
  plannedWeek: number | null;
  confirmedDate: string | null;
  periodStart: number | null;
  periodCount: number | null;
  customStartTime: string | null;
  customEndTime: string | null;
  room: string | null;
  topics: string | null;
  topicKeys?: string[];
  slideCount?: number | null;
  state: ClassTestState;
  cancellationNotice: string | null;
  /** Somebody saved a mark, so it cannot go. Only its editors are told. */
  marked?: boolean;
  version: number;
}

export interface FinalExamView {
  published?: boolean;
  result?: PrivateMark | null;
  id: string;
  courseId: string;
  examDate: string;
  startTime: string;
  endTime: string;
  room: string | null;
  syllabus: string | null;
  /** Somebody saved a mark, so it cannot go. Only its editors are told. */
  marked?: boolean;
  version: number;
}

export interface PrivateResultView extends PrivateMark {
  classTestId: string;
}
export interface PrivateMark {
  state: ResultState;
  scoreCents: number | null;
  version: number;
}

export type StudyStatus = "In progress" | "Done";

export interface LectureSlideView {
  taughtTopicKeys: string[];
  taughtWithoutTopics: boolean;
  studyStatus?: StudyStatus | null;
  id: string;
  courseId: string;
  teacherAssignmentId: string;
  title: string;
  driveUrl: string;
  topicKeys: string[];
  sortOrder: number;
  version: number;
}

/** A class or test that takes teachers and a room at some time. */
export type BusySlot = {
  /** "MTE 1105 of 25 Series" */
  what: string;
  teachers: string[];
  room: string | null;
  day: string;
  /** Missing for a class that comes back every week. */
  date?: string | null;
  start: string;
  end: string;
};

export interface SemesterData {
  /** What the other series have, for whoever plans this one. */
  elsewhere?: BusySlot[];
  attendance?: { courseId: string; occurrence: string; present: boolean }[];
  semester: SemesterOption;
  courses: CourseView[];
  weeklyMeetings: WeeklyMeetingView[];
  calendarChanges: CalendarChangeView[];
  classTests: ClassTestView[];
  finalExams: FinalExamView[];
  results: PrivateResultView[];
}

export interface RoutineGridEntry {
  labFinal?: boolean;
  /** The change that called it off or moved it away, or the cancelled test. Only the calendar shows it then. */
  cancelled?: string;
  /** Why a class test was cancelled. */
  reason?: string | null;
  /** Where it went, such as "Tue 10:50 AM", when it was moved. */
  movedTo?: string;
  /** What is not as usual on this day, such as "Moved from Mon 8:00 AM". */
  changed?: string;
  /** Only for a class test with times of its own. Outside P1 to P9 it has no period. */
  startTime?: string;
  endTime?: string;
  attendanceId?: string;
  originalDate?: string;
  teacherAssignmentId?: string;
  secondTeacherAssignmentId?: string | null;
  weeklyMeetingId?: string;
  key: string;
  kind: "class" | "lab" | "test";
  source: "weekly" | "calendar" | "test";
  courseId: string;
  courseCode: string;
  courseTitle: string;
  teacherNames: string[];
  room: string;
  labGroup?: LabGroup | null;
  day: ScheduleDayName;
  date: string;
  firstPeriod: number;
  periodCount: number;
  topics?: string | null;
  slideCount?: number | null;
}

export interface TeachingWeekSummary {
  weekIndex: number;
  isTeachingWeek: boolean;
  teachingWeekOrdinal: number;
  teachingWeeksCounted: number;
  targetTeachingWeeks: number;
}

export interface ScheduleAccessView {
  userId: string;
  email: string;
  isAdmin: boolean;
  ownSeries: string;
  ownSeriesConfigured: boolean;
}

export type StudentRole = "cr" | "cm";

export interface RoleAssignment {
  roll: string;
  seriesCode: string;
  role: StudentRole;
}

export interface ActionResult<T = undefined> {
  ok: boolean;
  data?: T;
  error?: string;
  stale?: boolean;
}

export interface AssessmentItemView {
  id: string;
  kind: "final" | "test";
  courseId: string;
  courseCode: string;
  courseTitle: string;
  teacherName: string | null;
  date: string;
  dateLabel: string;
  timeLabel: string;
  startTime: string;
  endTime: string;
  startMs: number;
  endMs: number;
  room: string | null;
  details: string | null;
}

export interface TestItemView {
  teacherPhoto?: string;
  id: string;
  courseId: string;
  courseCode: string;
  courseTitle: string;
  teacherName: string;
  teacherAssignmentId: string;
  slotNumber: number;
  plannedDay?: ScheduleDayName | null;
  plannedWeek: number | null;
  confirmedDate: string | null;
  dateLabel: string | null;
  timeLabel: string | null;
  room: string | null;
  topics: string | null;
  topicKeys?: string[];
  slideCount?: number | null;
  state: ClassTestState;
  cancellationNotice: string | null;
  version: number;
  result: PrivateResultView | null;
}

export interface TentativeWeekGroup {
  week: number | null;
  label: string;
  tests: TestItemView[];
}

export interface MarksCourseGroup {
  courseId: string;
  courseCode: string;
  courseTitle: string;
  tests: TestItemView[];
  cancelledTests: TestItemView[];
  average: {
    status: "none" | "not_enough" | "incomplete" | "provisional" | "final";
    displayAverage: string | null;
    counted: number;
    recordedCount: number;
    activeCount: number;
    neededForProvisional: number;
  };
}

export interface ExamViewData {
  upcoming: AssessmentItemView[];
  past: AssessmentItemView[];
  tentativeGroups: TentativeWeekGroup[];
  cancelledTests: TestItemView[];
  markGroups: MarksCourseGroup[];
  serverNowMs: number;
}

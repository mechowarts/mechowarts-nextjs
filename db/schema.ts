import {
  check,
  date,
  foreignKey,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  time,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const semesterState = pgEnum("semester_state", [
  "draft",
  "active",
  "archived",
]);
export const courseType = pgEnum("course_type", ["theory", "lab"]);
export const scheduleDay = pgEnum("schedule_day", [
  "Sat",
  "Sun",
  "Mon",
  "Tue",
  "Wed",
]);
export const calendarChangeAction = pgEnum("calendar_change_action", [
  "add",
  "remove",
]);
export const classTestState = pgEnum("class_test_state", [
  "planned",
  "confirmed",
  "cancelled",
]);
export const resultState = pgEnum("result_state", ["score", "absent"]);

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  version: integer("version").default(1).notNull(),
};

export const series = pgTable(
  "series",
  {
    code: varchar("code", { length: 2 }).primaryKey(),
    ...timestamps,
  },
  (table) => [
    check("series_code_two_digits", sql`${table.code} ~ '^[0-9]{2}$'`),
  ],
);

export const seriesRepresentatives = pgTable(
  "series_representatives",
  {
    seriesCode: varchar("series_code", { length: 2 })
      .notNull()
      .references(() => series.code),
    clerkUserId: text("clerk_user_id").notNull(),
    ...timestamps,
  },
  (table) => [
    primaryKey({ columns: [table.seriesCode, table.clerkUserId] }),
    index("series_representatives_clerk_user_id_idx").on(table.clerkUserId),
  ],
);

export const semesters = pgTable(
  "semesters",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    seriesCode: varchar("series_code", { length: 2 })
      .notNull()
      .references(() => series.code),
    level: varchar("level", { length: 3 }).notNull(),
    academicSession: varchar("academic_session", { length: 9 }).notNull(),
    firstTeachingDate: date("first_teaching_date").notNull(),
    targetTeachingWeeks: integer("target_teaching_weeks").notNull(),
    state: semesterState("state").default("draft").notNull(),
    routinePublishedAt: timestamp("routine_published_at", {
      withTimezone: true,
    }),
    testsPublishedAt: timestamp("tests_published_at", { withTimezone: true }),
    finalsPublishedAt: timestamp("finals_published_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    unique("semesters_series_level_session_unique").on(
      table.seriesCode,
      table.level,
      table.academicSession,
    ),
    uniqueIndex("semesters_one_active_per_series")
      .on(table.seriesCode)
      .where(sql`${table.state} = 'active'`),
    index("semesters_series_state_idx").on(table.seriesCode, table.state),
    check(
      "semesters_target_weeks_check",
      sql`${table.targetTeachingWeeks} in (13, 14)`,
    ),
  ],
);

export const courses = pgTable(
  "courses",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    semesterId: uuid("semester_id")
      .notNull()
      .references(() => semesters.id),
    code: varchar("code", { length: 24 }).notNull(),
    title: varchar("title", { length: 160 }).notNull(),
    type: courseType("type").notNull(),
    ...timestamps,
  },
  (table) => [
    unique("courses_semester_code_unique").on(table.semesterId, table.code),
    index("courses_semester_id_idx").on(table.semesterId),
  ],
);

export const teacherAssignments = pgTable(
  "teacher_assignments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id),
    teacherName: varchar("teacher_name", { length: 160 }).notNull(),
    ...timestamps,
  },
  (table) => [
    unique("teacher_assignments_course_id_id_unique").on(
      table.courseId,
      table.id,
    ),
    unique("teacher_assignments_course_teacher_unique").on(
      table.courseId,
      table.teacherName,
    ),
    index("teacher_assignments_course_id_idx").on(table.courseId),
  ],
);

export const weeklyMeetings = pgTable(
  "weekly_meetings",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    courseId: uuid("course_id").notNull(),
    teacherAssignmentId: uuid("teacher_assignment_id").notNull(),
    day: scheduleDay("day").notNull(),
    firstPeriod: integer("first_period").notNull(),
    periodCount: integer("period_count").notNull(),
    room: varchar("room", { length: 80 }).notNull(),
    ...timestamps,
  },
  (table) => [
    foreignKey({
      name: "weekly_meetings_course_teacher_fk",
      columns: [table.courseId, table.teacherAssignmentId],
      foreignColumns: [teacherAssignments.courseId, teacherAssignments.id],
    }),
    index("weekly_meetings_day_period_idx").on(table.day, table.firstPeriod),
    check(
      "weekly_meetings_first_period_check",
      sql`${table.firstPeriod} between 1 and 8`,
    ),
    check(
      "weekly_meetings_period_count_check",
      sql`${table.periodCount} between 1 and 8`,
    ),
  ],
);

export const calendarChanges = pgTable(
  "calendar_changes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    semesterId: uuid("semester_id")
      .notNull()
      .references(() => semesters.id),
    targetDate: date("target_date"),
    weekStartDate: date("week_start_date"),
    action: calendarChangeAction("action").notNull(),
    weeklyMeetingId: uuid("weekly_meeting_id").references(
      () => weeklyMeetings.id,
    ),
    courseId: uuid("course_id"),
    teacherAssignmentId: uuid("teacher_assignment_id"),
    day: scheduleDay("day"),
    firstPeriod: integer("first_period"),
    periodCount: integer("period_count"),
    room: varchar("room", { length: 80 }),
    ...timestamps,
  },
  (table) => [
    foreignKey({
      name: "calendar_changes_course_teacher_fk",
      columns: [table.courseId, table.teacherAssignmentId],
      foreignColumns: [teacherAssignments.courseId, teacherAssignments.id],
    }),
    index("calendar_changes_semester_date_idx").on(
      table.semesterId,
      table.targetDate,
    ),
    check(
      "calendar_changes_one_target_check",
      sql`(${table.targetDate} is not null and ${table.weekStartDate} is null) or (${table.targetDate} is null and ${table.weekStartDate} is not null)`,
    ),
    check(
      "calendar_changes_action_shape_check",
      sql`(${table.action} = 'remove' and ${table.weeklyMeetingId} is not null) or (${table.action} = 'add' and ${table.weeklyMeetingId} is null and ${table.courseId} is not null and ${table.teacherAssignmentId} is not null and ${table.day} is not null and ${table.firstPeriod} is not null and ${table.periodCount} is not null and ${table.room} is not null)`,
    ),
  ],
);

export const classTests = pgTable(
  "class_tests",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    courseId: uuid("course_id").notNull(),
    teacherAssignmentId: uuid("teacher_assignment_id").notNull(),
    slotNumber: integer("slot_number").notNull(),
    plannedWeek: integer("planned_week"),
    confirmedDate: date("confirmed_date"),
    periodStart: integer("period_start"),
    periodCount: integer("period_count"),
    customStartTime: time("custom_start_time"),
    customEndTime: time("custom_end_time"),
    room: varchar("room", { length: 80 }),
    topics: text("topics"),
    state: classTestState("state").default("planned").notNull(),
    cancellationNotice: text("cancellation_notice"),
    ...timestamps,
  },
  (table) => [
    foreignKey({
      name: "class_tests_course_teacher_fk",
      columns: [table.courseId, table.teacherAssignmentId],
      foreignColumns: [teacherAssignments.courseId, teacherAssignments.id],
    }),
    unique("class_tests_teacher_slot_unique").on(
      table.teacherAssignmentId,
      table.slotNumber,
    ),
    index("class_tests_course_id_idx").on(table.courseId),
    check("class_tests_slot_number_check", sql`${table.slotNumber} > 0`),
    check(
      "class_tests_planned_week_check",
      sql`${table.plannedWeek} is null or ${table.plannedWeek} > 0`,
    ),
    check(
      "class_tests_period_pair_check",
      sql`(${table.periodStart} is null and ${table.periodCount} is null) or (${table.periodStart} is not null and ${table.periodCount} is not null and ${table.periodStart} between 1 and 8 and ${table.periodCount} between 1 and 8)`,
    ),
    check(
      "class_tests_custom_time_pair_check",
      sql`(${table.customStartTime} is null and ${table.customEndTime} is null) or (${table.customStartTime} is not null and ${table.customEndTime} is not null and ${table.customEndTime} > ${table.customStartTime})`,
    ),
    check(
      "class_tests_confirmed_schedule_check",
      sql`${table.state} <> 'confirmed' or (${table.confirmedDate} is not null and ((${table.periodStart} is not null and ${table.periodCount} is not null and ${table.customStartTime} is null and ${table.customEndTime} is null) or (${table.periodStart} is null and ${table.periodCount} is null and ${table.customStartTime} is not null and ${table.customEndTime} is not null)))`,
    ),
  ],
);

export const finalExams = pgTable(
  "final_exams",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id),
    examDate: date("exam_date").notNull(),
    startTime: time("start_time").notNull(),
    endTime: time("end_time").notNull(),
    room: varchar("room", { length: 80 }),
    syllabus: text("syllabus"),
    ...timestamps,
  },
  (table) => [
    unique("final_exams_course_unique").on(table.courseId),
    index("final_exams_exam_date_idx").on(table.examDate),
    check(
      "final_exams_time_range_check",
      sql`${table.endTime} > ${table.startTime}`,
    ),
  ],
);

export const privateResults = pgTable(
  "private_results",
  {
    clerkUserId: text("clerk_user_id").notNull(),
    classTestId: uuid("class_test_id")
      .notNull()
      .references(() => classTests.id),
    state: resultState("state").notNull(),
    score: numeric("score", { precision: 4, scale: 2 }),
    ...timestamps,
  },
  (table) => [
    primaryKey({ columns: [table.clerkUserId, table.classTestId] }),
    index("private_results_class_test_id_idx").on(table.classTestId),
    check(
      "private_results_score_range_check",
      sql`(${table.state} = 'score' and ${table.score} is not null and ${table.score} between 0 and 20) or (${table.state} = 'absent' and ${table.score} is null)`,
    ),
    check(
      "private_results_two_decimal_places_check",
      sql`${table.score} is null or ${table.score} = round(${table.score}, 2)`,
    ),
  ],
);

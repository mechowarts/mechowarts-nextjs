import {
  jsonb,
  boolean,
  check,
  customType,
  date,
  doublePrecision,
  foreignKey,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  pgView,
  primaryKey,
  serial,
  text,
  time,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

/** A picture that belongs to a question. Its text shows it as {{name}}. */
export type Figure = {
  name: string;
  id: string;
  alt: string;
  width: number;
  height: number;
};

const bytes = customType<{ data: Buffer }>({
  dataType: () => "bytea",
  fromDriver: (value) => Buffer.from(value as Uint8Array),
});

export const semesterState = pgEnum("semester_state", [
  "draft",
  "active",
  "archived",
]);
export const courseType = pgEnum("course_type", ["theory", "lab"]);
export const labGroup = pgEnum("lab_group", ["pending", "first", "second"]);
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
export const studentRole = pgEnum("student_role", ["cr", "cm"]);
export const profileVisibility = pgEnum("profile_visibility", [
  "private",
  "series",
  "series_and_juniors",
  "public",
]);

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

// Superseded by studentRoles. Kept so a release from before that table still
// runs while this one is being deployed; drop it in a later migration.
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

// Roles belong to a roll number, so they apply to both of a student's logins.
export const studentRoles = pgTable(
  "student_roles",
  {
    roll: varchar("roll", { length: 7 }).notNull(),
    seriesCode: varchar("series_code", { length: 2 })
      .notNull()
      .references(() => series.code),
    role: studentRole("role").notNull(),
    assignedBy: text("assigned_by").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.roll, t.seriesCode, t.role] }),
    check("student_roles_roll_format", sql`${t.roll} ~ '^[0-9]{2}08[0-9]{3}$'`),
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
    labFinals:
      jsonb("lab_finals").$type<import("@/lib/schedule/types").LabFinals>(),
    vacations: jsonb("vacations")
      .$type<import("@/lib/schedule/types").Vacation[]>()
      .default([])
      .notNull(),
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

export const curriculum = pgTable("curriculum", {
  code: varchar("code", { length: 24 }).primaryKey(),
  level: varchar("level", { length: 3 }).notNull(),
  title: varchar("title", { length: 160 }).notNull(),
  type: courseType("type").notNull(),
  elective: boolean("elective").notNull().default(false),
  credits: numeric("credits", { precision: 4, scale: 2 }).notNull(),
  contact: varchar("contact", { length: 80 }).notNull(),
  syllabus: text("syllabus").notNull(),
  ...timestamps,
});

export const teachers = pgTable("teachers", {
  ruetProfile: text("ruet_profile"),
  name: varchar("name", { length: 160 }).primaryKey(),
  fullName: varchar("full_name", { length: 160 }),
  ...timestamps,
});

export const staff = pgTable("staff", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  role: varchar("role", { length: 120 }),
  contact: varchar("contact", { length: 160 }),
  ...timestamps,
});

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
    credits: numeric("credits", { precision: 4, scale: 2 }),
    labSwitchAfterWeek: integer("lab_switch_after_week"),
    contact: varchar("contact", { length: 80 }),
    syllabus: text("syllabus"),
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
    teacherName: varchar("teacher_name", { length: 160 })
      .notNull()
      .references(() => teachers.name),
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
    secondTeacherAssignmentId: uuid("second_teacher_assignment_id"),
    switchWeek: integer("switch_week"),
    labGroup: labGroup("lab_group"),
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
    foreignKey({
      name: "weekly_meetings_second_teacher_fk",
      columns: [table.courseId, table.secondTeacherAssignmentId],
      foreignColumns: [teacherAssignments.courseId, teacherAssignments.id],
    }),
    check(
      "weekly_meetings_switch_check",
      sql`(${table.secondTeacherAssignmentId} is null and ${table.switchWeek} is null) or
    (${table.secondTeacherAssignmentId} is not null and ${table.secondTeacherAssignmentId} <> ${table.teacherAssignmentId}
    and (${table.switchWeek} is null or ${table.switchWeek} between 2 and 14))`,
    ),
    index("weekly_meetings_day_period_idx").on(table.day, table.firstPeriod),
    check(
      "weekly_meetings_first_period_check",
      sql`${table.firstPeriod} between 1 and 9`,
    ),
    check(
      "weekly_meetings_period_count_check",
      sql`${table.periodCount} between 1 and 9`,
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
    originalDate: date("original_date"),
    replacesMeetingId: uuid("replaces_meeting_id").references(
      () => weeklyMeetings.id,
      { onDelete: "set null" },
    ),
    secondTeacherAssignmentId: uuid("second_teacher_assignment_id").references(
      () => teacherAssignments.id,
    ),
    weekStartDate: date("week_start_date"),
    action: calendarChangeAction("action").notNull(),
    weeklyMeetingId: uuid("weekly_meeting_id").references(
      () => weeklyMeetings.id,
    ),
    courseId: uuid("course_id"),
    teacherAssignmentId: uuid("teacher_assignment_id"),
    labGroup: labGroup("lab_group"),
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
    published: boolean("published").notNull().default(false),
    slotNumber: integer("slot_number").notNull(),
    plannedDay: scheduleDay("planned_day"),
    plannedWeek: integer("planned_week"),
    confirmedDate: date("confirmed_date"),
    periodStart: integer("period_start"),
    periodCount: integer("period_count"),
    customStartTime: time("custom_start_time"),
    customEndTime: time("custom_end_time"),
    room: varchar("room", { length: 80 }),
    topics: text("topics"),
    topicKeys: jsonb("topic_keys").$type<string[]>().default([]).notNull(),
    slideCount: integer("slide_count"),
    slideIds: jsonb("slide_ids").$type<string[]>().default([]).notNull(),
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
      "class_tests_slide_count_check",
      sql`${table.slideCount} is null or ${table.slideCount} between 0 and 999`,
    ),
    check(
      "class_tests_planned_week_check",
      sql`${table.plannedWeek} is null or ${table.plannedWeek} > 0`,
    ),
    check(
      "class_tests_period_pair_check",
      sql`(${table.periodStart} is null and ${table.periodCount} is null) or (${table.periodStart} is not null and ${table.periodCount} is not null and ${table.periodStart} between 1 and 9 and ${table.periodCount} between 1 and 9)`,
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

export const courseBooks = pgTable(
  "course_books",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 200 }).notNull(),
    author: varchar("author", { length: 200 }),
    url: text("url"),
  },
  (table) => [index("course_books_course_idx").on(table.courseId)],
);

export const lectureSlides = pgTable(
  "lecture_slides",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    teacherAssignmentId: uuid("teacher_assignment_id")
      .notNull()
      .references(() => teacherAssignments.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 160 }).notNull(),
    driveUrl: text("drive_url").notNull(),
    topicKeys: jsonb("topic_keys").$type<string[]>().default([]).notNull(),
    taughtTopicKeys: jsonb("taught_topic_keys")
      .$type<string[]>()
      .default([])
      .notNull(),
    taughtWithoutTopics: boolean("taught_without_topics")
      .default(false)
      .notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    ...timestamps,
  },
  (table) => [
    index("lecture_slides_course_id_idx").on(table.courseId),
    index("lecture_slides_teacher_id_idx").on(table.teacherAssignmentId),
    index("lecture_slides_course_sort_idx").on(table.courseId, table.sortOrder),
  ],
);

export const privateTopicProgress = pgTable(
  "private_topic_progress",
  {
    userId: text("user_id").notNull(),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    topicKey: text("topic_key").notNull(),
    status: text("status", { enum: ["Studying", "Learned"] }).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.courseId, table.topicKey] }),
    check(
      "private_topic_progress_status_check",
      sql`${table.status} in ('Studying','Learned')`,
    ),
  ],
);

export const privateSlideProgress = pgTable(
  "private_slide_progress",
  {
    userId: text("user_id").notNull(),
    slideId: uuid("slide_id")
      .notNull()
      .references(() => lectureSlides.id, { onDelete: "cascade" }),
    status: text("status", { enum: ["In progress", "Done"] }).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.slideId] }),
    check(
      "private_slide_progress_status_check",
      sql`${table.status} in ('In progress','Done')`,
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
    published: boolean("published").notNull().default(false),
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

export const privateFinalResults = pgTable(
  "private_final_results",
  {
    clerkUserId: text("clerk_user_id").notNull(),
    finalExamId: uuid("final_exam_id")
      .notNull()
      .references(() => finalExams.id),
    state: resultState("state").notNull(),
    score: numeric("score", { precision: 6, scale: 2 }),
    ...timestamps,
  },
  (table) => [
    primaryKey({ columns: [table.clerkUserId, table.finalExamId] }),
    index("private_final_results_exam_idx").on(table.finalExamId),
    check(
      "private_final_results_score_check",
      sql`(${table.state} = 'score' and ${table.score} is not null and ${table.score} >= 0) or (${table.state} = 'absent' and ${table.score} is null)`,
    ),
  ],
);

export const attendance = pgTable(
  "private_attendance",
  {
    userId: text("user_id").notNull(),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    occurrence: text("occurrence").notNull(),
    present: boolean("present").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.courseId, table.occurrence] }),
  ],
);

export const topicProgress = pgTable(
  "topic_progress",
  {
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    topicKey: varchar("topic_key", { length: 80 }).notNull(),
    teacherId: uuid("teacher_id").references(() => teacherAssignments.id, {
      onDelete: "set null",
    }),
    status: text("status").notNull().default("Planned"),
  },
  (t) => [primaryKey({ columns: [t.courseId, t.topicKey] })],
);

export const rollAccounts = pgTable(
  "roll_accounts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    roll: varchar("roll", { length: 7 }).notNull().unique(),
    seriesCode: varchar("series_code", { length: 2 })
      .notNull()
      .references(() => series.code),
    fullName: varchar("full_name", { length: 100 }).notNull(),
    passwordHash: text("password_hash").notNull(),
    approvedBy: text("approved_by"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    check(
      "roll_matches_series",
      sql`${t.roll} ~ '^[0-9]{2}08[0-9]{3}$' and left(${t.roll},2)=${t.seriesCode}`,
    ),
  ],
);
export const studentProfileFields = pgTable(
  "student_profile_fields",
  {
    roll: varchar("roll", { length: 7 }).notNull(),
    fieldKey: text("field_key").notNull(),
    value: text("value"),
    visibility: profileVisibility("visibility").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [primaryKey({ columns: [t.roll, t.fieldKey] })],
);
export const rollSessions = pgTable(
  "roll_sessions",
  {
    digest: text("digest").primaryKey(),
    accountId: uuid("account_id")
      .notNull()
      .references(() => rollAccounts.id, { onDelete: "cascade" }),
    expires: timestamp("expires", { withTimezone: true }).notNull(),
  },
  (t) => [index("roll_sessions_account_idx").on(t.accountId)],
);
export const rollAttempts = pgTable("roll_attempts", {
  roll: varchar("roll", { length: 7 }).primaryKey(),
  attempts: integer("attempts").notNull(),
  until: timestamp("until", { withTimezone: true }).notNull(),
});

// Each legacy account contributes its private data at most once.
export const studentDataLinks = pgTable("student_data_links", {
  accountId: text("account_id").primaryKey(),
  roll: varchar("roll", { length: 7 }).notNull(),
  linkedAt: timestamp("linked_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const studentPresence = pgTable("student_presence", {
  roll: varchar("roll", { length: 7 }).primaryKey(),
  seenAt: timestamp("seen_at", { withTimezone: true }).defaultNow().notNull(),
});

export const chatGroups = pgTable("chat_groups", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 64 }).notNull(),
  creator: varchar("creator", { length: 7 }).notNull(),
});
export const chatMembers = pgTable(
  "chat_members",
  {
    groupId: uuid("group_id")
      .notNull()
      .references(() => chatGroups.id, { onDelete: "cascade" }),
    roll: varchar("roll", { length: 7 }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.roll, t.groupId] })],
);

export const focusSessions = pgTable(
  "focus_sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    roll: varchar("roll", { length: 7 }).notNull(),
    courseId: uuid("course_id").references(() => courses.id, {
      onDelete: "set null",
    }),
    minutes: integer("minutes").notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    pausedMs: integer("paused_ms"),
  },
  (t) => [
    index("focus_student").on(t.roll, t.endsAt),
    index("focus_end").on(t.endsAt),
    check(
      "focus_duration",
      sql`${t.minutes} in (15,25,50) and ((${t.endsAt} is null) <> (${t.pausedMs} is null))`,
    ),
  ],
);
/** Topics that have paid their XP. No link to the course, so XP outlives it. */
export const topicXp = pgTable(
  "topic_xp",
  {
    roll: varchar("roll", { length: 7 }).notNull(),
    courseId: uuid("course_id").notNull(),
    topicKey: text("topic_key").notNull(),
    earnedOn: date("earned_on")
      .default(sql`((now() at time zone 'Asia/Dhaka')::date)`)
      .notNull(),
  },
  (t) => [primaryKey({ columns: [t.roll, t.courseId, t.topicKey] })],
);
/**
 * A student's grades in one finished semester. Private to them. `xp` is what a
 * higher CGPA paid. It never goes down, even when a grade is corrected.
 */
export const semesterResults = pgTable(
  "semester_results",
  {
    roll: varchar("roll", { length: 7 }).notNull(),
    level: varchar("level", { length: 3 }).notNull(),
    /** The letter of each course, by its curriculum code. */
    grades: jsonb("grades").$type<Record<string, string>>().notNull(),
    xp: integer("xp").default(0).notNull(),
    earnedOn: date("earned_on"),
  },
  (t) => [
    primaryKey({ columns: [t.roll, t.level] }),
    check(
      "semester_results_xp",
      sql`${t.xp} >= 0 and (${t.xp} > 0) = (${t.earnedOn} is not null)`,
    ),
  ],
);
/**
 * What a student finished in a lesson. A row is written once and never changed,
 * so each step pays once. The lessons themselves are in `data/lessons`.
 */
export const lessonSteps = pgTable(
  "lesson_steps",
  {
    roll: varchar("roll", { length: 7 }).notNull(),
    lesson: varchar("lesson", { length: 80 }).notNull(),
    step: text("step", { enum: ["watch", "build", "write"] }).notNull(),
    earnedOn: date("earned_on")
      .default(sql`((now() at time zone 'Asia/Dhaka')::date)`)
      .notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.roll, t.lesson, t.step] }),
    check("lesson_step_known", sql`${t.step} in ('watch','build','write')`),
  ],
);
/**
 * A finished lesson that a student went over again. It comes back three times,
 * each a longer while after the last one. Rows are never changed.
 */
export const lessonReviews = pgTable(
  "lesson_reviews",
  {
    roll: varchar("roll", { length: 7 }).notNull(),
    lesson: varchar("lesson", { length: 80 }).notNull(),
    round: integer("round").notNull(),
    doneOn: date("done_on")
      .default(sql`((now() at time zone 'Asia/Dhaka')::date)`)
      .notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.roll, t.lesson, t.round] }),
    check("lesson_review_round", sql`${t.round} between 1 and 3`),
  ],
);
/**
 * Every point of XP, counted from the real records. Days are in Dhaka and a
 * week starts on Saturday. Always filter it by roll.
 */
export const xpDaily = pgView("xp_daily", {
  roll: varchar("roll", { length: 7 }).notNull(),
  day: date("day").notNull(),
  source: text("source", {
    enum: [
      "focus",
      "steady",
      "topic",
      "lesson",
      "championship",
      "cgpa",
      "report",
      "fix",
    ],
  }).notNull(),
  amount: integer("amount").notNull(),
}).as(sql`
  with days as not materialized (
    select roll, (ends_at at time zone 'Asia/Dhaka')::date as day, sum(minutes)::int as minutes
    from focus_sessions where ends_at <= now() group by 1, 2
  )
  select roll, day, 'focus' as source, least(120, minutes) as amount from days
  union all
  select roll, day, 'steady', 50 from (
    select roll, day, row_number() over (
      partition by roll, day - (extract(dow from day)::int + 1) % 7 order by day
    ) as nth from days
  ) numbered where nth = 4
  union all
  select roll, earned_on, 'topic', 10 * count(*)::int from topic_xp group by 1, 2
  union all
  select roll, earned_on, 'lesson', sum(case step when 'watch' then 10 else 20 end)::int
  from lesson_steps group by 1, 2
  union all
  select roll, done_on, 'lesson', 5 * count(*)::int from lesson_reviews group by 1, 2
  union all
  select e.roll, c.day, 'championship', e.xp
  from championship_entries e join championships c on c.id = e.championship_id
  where e.xp > 0
  union all
  select roll, earned_on, 'cgpa', xp from semester_results where xp > 0
  union all
  select r.roll, (r.closed_at at time zone 'Asia/Dhaka')::date, 'report', least(75, 15 * count(*)::int)
  from question_reports r join question_fixes f on f.id = r.fix_id
  where f.undone_at is null and f.roll <> r.roll group by 1, 2
  union all
  select roll, (created_at at time zone 'Asia/Dhaka')::date, 'fix', least(150, 30 * count(*)::int)
  from question_fixes where earns and undone_at is null group by 1, 2`);
/** A student's result in one closed week. Rows are never changed. */
export const leagueWeeks = pgTable(
  "league_weeks",
  {
    roll: varchar("roll", { length: 7 }).notNull(),
    /** The Saturday it started. */
    week: date("week").notNull(),
    seriesCode: varchar("series_code", { length: 2 }).notNull(),
    tier: integer("tier").notNull(),
    xp: integer("xp").notNull(),
    place: integer("place").notNull(),
    nextTier: integer("next_tier").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.roll, t.week] }),
    index("league_series_week").on(t.seriesCode, t.week),
    check(
      "league_tiers",
      sql`${t.tier} between 1 and 3 and ${t.nextTier} between 1 and 3`,
    ),
  ],
);
export const questionState = pgEnum("question_state", [
  "draft",
  "checked",
  "retired",
]);
/** Where a question was asked before. */
export type PaperRef = { year: number; exam: "final" | "ct"; part: string };
/** Questions to practise on. They must never be put in the repository. */
export const questions = pgTable(
  "questions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    courseCode: varchar("course_code", { length: 24 })
      .notNull()
      .references(() => curriculum.code),
    /** A key from the course's syllabus. */
    topicKey: text("topic_key"),
    /** The computer marks a choice and a number. Students mark written ones. */
    kind: text("kind", { enum: ["choice", "number", "written"] }).notNull(),
    body: text("body").notNull(),
    choices: jsonb("choices").$type<string[]>(),
    answerIndex: integer("answer_index"),
    answerValue: doublePrecision("answer_value"),
    tolerancePercent: doublePrecision("tolerance_percent"),
    unit: varchar("unit", { length: 20 }),
    explanation: text("explanation").notNull(),
    /** Exam years the original question was asked in. */
    askedIn: integer("asked_in").array().notNull(),
    papers: jsonb("papers").$type<PaperRef[]>().default([]).notNull(),
    /** What it was worth in the exam. */
    marks: doublePrecision("marks"),
    /** The pictures its texts show, as {{name}}. */
    figures: jsonb("figures").$type<Figure[]>().default([]).notNull(),
    state: questionState("state").default("draft").notNull(),
    writtenBy: varchar("written_by", { length: 7 }).notNull(),
    checkedBy: varchar("checked_by", { length: 7 }),
    checkedAt: timestamp("checked_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    index("question_course_state").on(t.courseCode, t.state),
    uniqueIndex("question_once").on(t.courseCode, sql`md5(${t.body})`),
    check(
      "question_answer",
      sql`case ${t.kind}
        when 'choice' then ${t.answerValue} is null and coalesce(jsonb_array_length(${t.choices}) = 4 and ${t.answerIndex} between 0 and 3, false)
        when 'number' then ${t.choices} is null and ${t.answerIndex} is null and coalesce(${t.answerValue} is not null and ${t.tolerancePercent} between 0 and 20, false)
        when 'written' then ${t.choices} is null and ${t.answerIndex} is null and ${t.answerValue} is null
        else false end`,
    ),
    check(
      "question_checked",
      sql`(${t.state} <> 'checked') or (${t.checkedBy} is not null and ${t.checkedAt} is not null)`,
    ),
  ],
);
/** Who has seen the answer of a question, and when they first did. */
export const questionSeen = pgTable(
  "question_seen",
  {
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    roll: varchar("roll", { length: 7 }).notNull(),
    seenAt: timestamp("seen_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.questionId, t.roll] })],
);
/** Pictures in questions. A row never changes, so browsers can keep it. */
export const questionFigures = pgTable("question_figures", {
  id: uuid("id").defaultRandom().primaryKey(),
  /** The same picture is kept once. */
  hash: varchar("hash", { length: 64 }).notNull().unique(),
  type: text("type", { enum: ["svg", "webp"] }).notNull(),
  /** Drawings are kept gzipped. */
  data: bytes("data").notNull(),
  addedBy: varchar("added_by", { length: 7 }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
/** The parts of a question that a fix can change. */
export type QuestionContent = Pick<
  typeof questions.$inferSelect,
  | "topicKey"
  | "kind"
  | "body"
  | "choices"
  | "answerIndex"
  | "answerValue"
  | "tolerancePercent"
  | "unit"
  | "explanation"
  | "figures"
> &
  // Fixes from before December 2026 were kept without these.
  Partial<Pick<typeof questions.$inferSelect, "askedIn" | "papers" | "marks">>;
/** Every change to a question that was in use, and what it was before. */
export const questionFixes = pgTable(
  "question_fixes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    roll: varchar("roll", { length: 7 }).notNull(),
    /** The version of the question that this fix made. */
    version: integer("version").notNull(),
    before: jsonb("before").$type<QuestionContent>().notNull(),
    note: varchar("note", { length: 500 }),
    /** It answered somebody else's report, so it earns XP. */
    earns: boolean("earns").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    undoneBy: varchar("undone_by", { length: 7 }),
    undoneAt: timestamp("undone_at", { withTimezone: true }),
  },
  (t) => [
    index("question_fix_roll").on(t.roll),
    index("question_fix_question").on(t.questionId),
  ],
);
/** "Something is wrong here", from a student. */
export const questionReports = pgTable(
  "question_reports",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    roll: varchar("roll", { length: 7 }).notNull(),
    reason: text("reason", {
      enum: ["answer", "question", "figure", "topic", "other"],
    }).notNull(),
    note: varchar("note", { length: 500 }).notNull(),
    /** Fixed, or kept because nothing was wrong. */
    state: text("state", { enum: ["open", "fixed", "kept"] })
      .default("open")
      .notNull(),
    fixId: uuid("fix_id").references(() => questionFixes.id),
    closedBy: varchar("closed_by", { length: 7 }),
    closedAt: timestamp("closed_at", { withTimezone: true }),
    /** Why the question was right after all. */
    reply: varchar("reply", { length: 500 }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    uniqueIndex("question_report_open")
      .on(t.questionId, t.roll)
      .where(sql`${t.state} = 'open'`),
    index("question_report_roll").on(t.roll),
    check(
      "question_report_closed",
      sql`(${t.state} = 'open') = (${t.closedAt} is null) and (${t.state} = 'fixed') = (${t.fixId} is not null)`,
    ),
  ],
);
/** How it went the last time a student tried a question. */
export const questionTries = pgTable(
  "question_tries",
  {
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    roll: varchar("roll", { length: 7 }).notNull(),
    right: boolean("right").notNull(),
    triedAt: timestamp("tried_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [primaryKey({ columns: [t.roll, t.questionId] })],
);
/**
 * What a student saved to come back to. A question that was taken off the list
 * keeps its row, so a list that is open doesn't shift under them.
 */
export const questionSaves = pgTable(
  "question_saves",
  {
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    roll: varchar("roll", { length: 7 }).notNull(),
    saved: boolean("saved").notNull(),
    changedAt: timestamp("changed_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [primaryKey({ columns: [t.roll, t.questionId] })],
);
/** One question of a mock test. `got` stays empty until it is marked. */
export type MockItem = {
  id: string;
  outOf: number;
  answer: string | null;
  got: number | null;
};
export const mockTests = pgTable(
  "mock_tests",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    roll: varchar("roll", { length: 7 }).notNull(),
    courseCode: varchar("course_code", { length: 24 })
      .notNull()
      .references(() => curriculum.code),
    title: varchar("title", { length: 120 }).notNull(),
    items: jsonb("items").$type<MockItem[]>().notNull(),
    startedAt: timestamp("started_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
  },
  (t) => [index("mock_test_roll").on(t.roll, t.startedAt)],
);
/**
 * The test of one series on one Friday evening. It is written when the first
 * student starts, so everyone gets the same questions. `level` and `topics`
 * are copies, because XP must outlive the semester.
 */
export const championships = pgTable(
  "championships",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    seriesCode: varchar("series_code", { length: 2 })
      .notNull()
      .references(() => series.code),
    level: varchar("level", { length: 3 }).notNull(),
    day: date("day").notNull(),
    opensAt: timestamp("opens_at", { withTimezone: true }).notNull(),
    closesAt: timestamp("closes_at", { withTimezone: true }).notNull(),
    /** What it covers. No topics means the whole course. */
    covers: jsonb("covers")
      .$type<{ course: string; topics: string[] }[]>()
      .notNull(),
    /** When it was marked. Nothing counts before that. */
    settledAt: timestamp("settled_at", { withTimezone: true }),
  },
  (t) => [
    unique("championship_once").on(t.seriesCode, t.day),
    check("championship_times", sql`${t.closesAt} > ${t.opensAt}`),
  ],
);
export const championshipQuestions = pgTable(
  "championship_questions",
  {
    championshipId: uuid("championship_id")
      .notNull()
      .references(() => championships.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id),
    /** The version it was marked with. A later one means the answer changed. */
    version: integer("version"),
    /** The question was wrong, so everyone gets the mark. */
    everyoneRight: boolean("everyone_right").default(false).notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.championshipId, t.position] }),
    unique("championship_question_once").on(t.championshipId, t.questionId),
    index("championship_question").on(t.questionId),
  ],
);
export const championshipEntries = pgTable(
  "championship_entries",
  {
    championshipId: uuid("championship_id")
      .notNull()
      .references(() => championships.id, { onDelete: "cascade" }),
    roll: varchar("roll", { length: 7 }).notNull(),
    startedAt: timestamp("started_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    submittedAt: timestamp("submitted_at", { withTimezone: true }),
    /** What they answered, by the id of the question. */
    answers: jsonb("answers")
      .$type<Record<string, string>>()
      .default({})
      .notNull(),
    /** The rest is empty until the championship is marked. */
    marks: integer("marks"),
    place: integer("place"),
    /** Marking again after a correction never makes this lower. */
    xp: integer("xp"),
  },
  (t) => [
    primaryKey({ columns: [t.championshipId, t.roll] }),
    index("championship_entry_roll").on(t.roll),
    check(
      "championship_entry_marked",
      sql`(${t.marks} is null) = (${t.xp} is null) and (${t.place} is null or ${t.marks} is not null) and coalesce(${t.xp}, 0) >= 0`,
    ),
  ],
);
/** A badge, by its name in `lib/badges`. Given once and never taken away. */
export const studentBadges = pgTable(
  "student_badges",
  {
    roll: varchar("roll", { length: 7 }).notNull(),
    badge: varchar("badge", { length: 30 }).notNull(),
    earnedAt: timestamp("earned_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [primaryKey({ columns: [t.roll, t.badge] })],
);
export const pushSubscriptions = pgTable(
  "push_subscriptions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    roll: varchar("roll", { length: 7 }).notNull(),
    endpoint: text("endpoint").notNull().unique(),
    p256dh: text("p256dh").notNull(),
    auth: text("auth").notNull(),
    userAgent: varchar("user_agent", { length: 300 }),
    ...timestamps,
  },
  (t) => [
    index("push_subscriptions_roll_idx").on(t.roll),
    check("push_roll_format", sql`${t.roll} ~ '^[0-9]{2}08[0-9]{3}$'`),
  ],
);

/**
 * News that is written down when it happens, because the schedule only knows how
 * things are now. It is for a semester's students, or for one of them.
 */
export const bellNews = pgTable(
  "bell_news",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    semesterId: uuid("semester_id").references(() => semesters.id, {
      onDelete: "cascade",
    }),
    roll: varchar("roll", { length: 7 }),
    /** What it is about. The bell shows the newest news of each subject. */
    subject: varchar("subject", { length: 120 }).notNull(),
    title: text("title").notNull(),
    body: text("body").notNull(),
    href: text("href").notNull(),
    /** The half of the series it is for. Empty means everyone. */
    labGroup: labGroup("lab_group"),
    /** Nobody needs it after this day. */
    lastDay: date("last_day"),
    /** How it was before, to notice when somebody puts it back. */
    was: jsonb("was").$type<
      import("@/lib/notifications/schedule-news").State
    >(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    index("bell_news_semester").on(t.semesterId, t.createdAt),
    index("bell_news_roll").on(t.roll),
    check("bell_news_for", sql`num_nonnulls(${t.semesterId}, ${t.roll}) = 1`),
  ],
);

// Notifications are worked out from the schedule, chat and
// `bell_news`. A row here only means the student has read one, or cleared it.
export const notificationStates = pgTable(
  "notification_states",
  {
    roll: varchar("roll", { length: 7 }).notNull(),
    key: varchar("key", { length: 200 }).notNull(),
    cleared: boolean("cleared").default(false).notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.roll, t.key] }),
    check("notification_roll_format", sql`${t.roll} ~ '^[0-9]{2}08[0-9]{3}$'`),
  ],
);

export const chatMessages = pgTable(
  "chat_messages",
  {
    id: serial("id").primaryKey(),
    clientId: uuid("client_id").notNull(),
    sender: varchar("sender", { length: 7 }).notNull(),
    groupId: uuid("group_id").references(() => chatGroups.id, {
      onDelete: "cascade",
    }),
    recipient: varchar("recipient", { length: 7 }),
    seriesCode: varchar("series_code", { length: 2 }),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    unique("chat_sender_request").on(t.sender, t.clientId),
    index("chat_group_messages").on(t.groupId, t.id),
    index("chat_series_messages").on(t.seriesCode, t.id),
    index("chat_outgoing").on(t.sender, t.recipient, t.id),
    index("chat_incoming").on(t.recipient, t.sender, t.id),
    check(
      "chat_destination",
      sql`num_nonnulls(${t.recipient},${t.seriesCode},${t.groupId})=1 and (${t.seriesCode} is null or ${t.seriesCode}=left(${t.sender},2)) and ${t.sender} is distinct from ${t.recipient}`,
    ),
    check(
      "chat_body_length",
      sql`char_length(trim(${t.body})) between 1 and 4000`,
    ),
  ],
);
/**
 * A student's notes for a course. Free ones are on Google Drive. Paid ones are
 * kept in `note_pages`, and are bought from the owner directly.
 */
export const notes = pgTable(
  "notes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    roll: varchar("roll", { length: 7 }).notNull(),
    courseCode: varchar("course_code", { length: 24 })
      .notNull()
      .references(() => curriculum.code),
    title: varchar("title", { length: 120 }).notNull(),
    /** Copied from the syllabus. Empty means the whole course. */
    topics: text("topics").array().notNull(),
    about: text("about"),
    driveUrl: text("drive_url"),
    /** Whole taka. */
    price: integer("price"),
    /** The owner's bKash number. */
    payTo: varchar("pay_to", { length: 11 }),
    state: text("state", { enum: ["draft", "published", "archived"] })
      .default("draft")
      .notNull(),
    ...timestamps,
  },
  (t) => [
    index("note_course").on(t.courseCode, t.state),
    index("note_owner").on(t.roll),
    check("note_state", sql`${t.state} in ('draft','published','archived')`),
    check(
      "note_free_or_paid",
      sql`(${t.driveUrl} is not null and ${t.price} is null and ${t.payTo} is null) or (${t.driveUrl} is null and ${t.price} is not null and ${t.payTo} is not null)`,
    ),
    check("note_price", sql`${t.price} between 10 and 2000`),
  ],
);
/** One page of a paid note. `data` is encrypted, see `lib/notes/vault.ts`. */
export const notePages = pgTable(
  "note_pages",
  {
    noteId: uuid("note_id")
      .notNull()
      .references(() => notes.id, { onDelete: "cascade" }),
    page: integer("page").notNull(),
    width: integer("width").notNull(),
    height: integer("height").notNull(),
    bytes: integer("bytes").notNull(),
    data: bytes("data").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.noteId, t.page] }),
    check("note_page_number", sql`${t.page} between 1 and 100`),
  ],
);
/** What goes with a note: a slide or book of ours, or another address. */
export const noteLinks = pgTable(
  "note_links",
  {
    noteId: uuid("note_id")
      .notNull()
      .references(() => notes.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    slideId: uuid("slide_id").references(() => lectureSlides.id, {
      onDelete: "cascade",
    }),
    bookId: uuid("book_id").references(() => courseBooks.id, {
      onDelete: "cascade",
    }),
    title: varchar("title", { length: 160 }),
    url: text("url"),
  },
  (t) => [
    primaryKey({ columns: [t.noteId, t.position] }),
    index("note_link_slide").on(t.slideId),
    index("note_link_book").on(t.bookId),
    check(
      "note_link_one",
      sql`num_nonnulls(${t.slideId}, ${t.bookId}, ${t.url}) = 1 and (${t.url} is null) = (${t.title} is null)`,
    ),
  ],
);
export const notePurchases = pgTable(
  "note_purchases",
  {
    noteId: uuid("note_id")
      .notNull()
      .references(() => notes.id, { onDelete: "cascade" }),
    roll: varchar("roll", { length: 7 }).notNull(),
    price: integer("price").notNull(),
    /** The bKash transaction ID the buyer wrote. */
    reference: varchar("reference", { length: 12 }).notNull(),
    state: text("state", { enum: ["waiting", "paid", "refused"] })
      .default("waiting")
      .notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    decidedAt: timestamp("decided_at", { withTimezone: true }),
  },
  (t) => [
    primaryKey({ columns: [t.noteId, t.roll] }),
    index("note_purchase_buyer").on(t.roll),
    uniqueIndex("note_purchase_reference")
      .on(t.reference)
      .where(sql`${t.state} <> 'refused'`),
    check(
      "note_purchase_state",
      sql`${t.state} in ('waiting','paid','refused') and (${t.state} = 'waiting') = (${t.decidedAt} is null)`,
    ),
  ],
);

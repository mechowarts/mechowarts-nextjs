import type { CoverCourse, CoverStyle, CoverTeacher } from "./report-cover";

export type CoverMemory = {
  name?: string;
  group?: string;
  style?: Partial<CoverStyle>;
  /** The last number they made a cover for, by course and kind. */
  numbers?: Record<string, string>;
  /** Only for people without an account, who type these in themselves. */
  roll?: string;
  department?: string;
  session?: string;
  section?: string;
  courses?: CoverCourse[];
};
/** Where the open cover maker keeps things, in place of a roll number. */
export const OPEN = "open";

const key = (roll: string) => "report-cover-" + roll;

const text = (value: unknown) =>
  typeof value === "string" ? value : undefined;
const isTeacher = (value: unknown): value is CoverTeacher => {
  const teacher = value as CoverTeacher | null;
  return (
    text(teacher?.name) !== undefined &&
    text(teacher?.designation) !== undefined &&
    text(teacher?.department) !== undefined
  );
};
const isCourse = (value: unknown): value is CoverCourse => {
  const course = value as CoverCourse | null;
  return (
    !!text(course?.code) &&
    text(course?.title) !== undefined &&
    typeof course?.lab === "boolean" &&
    Array.isArray(course.teachers) &&
    course.teachers.every(isTeacher) &&
    Array.isArray(course.dates)
  );
};

/** What this browser remembers for one student. It never leaves the device. */
export function readCoverMemory(roll: string): CoverMemory {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key(roll)) ?? "{}");
    if (!saved || typeof saved !== "object") return {};
    const { name, group, style, numbers, courses, ...rest } = saved as Record<
      string,
      unknown
    >;
    return {
      name: text(name),
      group: text(group),
      roll: text(rest.roll),
      department: text(rest.department),
      session: text(rest.session),
      section: text(rest.section),
      courses: Array.isArray(courses) ? courses.filter(isCourse) : undefined,
      style:
        style && typeof style === "object"
          ? Object.fromEntries(
              Object.entries(style).filter(([, on]) => typeof on === "boolean"),
            )
          : undefined,
      numbers:
        numbers && typeof numbers === "object"
          ? Object.fromEntries(
              Object.entries(numbers).filter(([, n]) => typeof n === "string"),
            )
          : undefined,
    };
  } catch {
    return {};
  }
}

export function saveCoverMemory(roll: string, memory: CoverMemory) {
  try {
    localStorage.setItem(key(roll), JSON.stringify(memory));
  } catch {
    // Private windows can refuse. The cover still works.
  }
}

/** For shared computers. */
export function clearCoverMemory(roll: string) {
  try {
    localStorage.removeItem(key(roll));
  } catch {
    // Nothing was saved either.
  }
}

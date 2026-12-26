import type { TeacherView } from "./types";

export type ShownTeacher = Pick<
  TeacherView,
  "teacherName" | "shortName" | "photo"
>;

/**
 * How to show a teacher of the directory. `name` is what the timetable calls
 * them: letters such as "FRB", which are right in a narrow grid, or a whole
 * name, which gives way everywhere once somebody corrected it.
 */
export const shownNames = (name: string, fullName?: string | null) => ({
  teacherName: fullName || name,
  shortName: fullName && /^[A-Z][A-Z\d.-]{0,6}$/.test(name) ? name : undefined,
});

/** The name for a narrow grid. */
export const shortName = ({ teacherName, shortName }: ShownTeacher) =>
  shortName ?? teacherName;

/** The teachers of a class in the timetable, with their pictures. */
export const namedTeachers = (
  names: string[],
  known: ShownTeacher[] = [],
): ShownTeacher[] =>
  names.map(
    (name) =>
      known.find((t) => t.teacherName === name) ?? { teacherName: name },
  );

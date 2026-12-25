import type { TeacherView } from "./types";

export type ShownTeacher = Pick<TeacherView, "teacherName" | "photo">;

/** Two teachers who share a class are stored as "One / Two". */
export function namedTeachers(
  names: string,
  known: ShownTeacher[] = [],
): ShownTeacher[] {
  return names
    .split(" / ")
    .map(
      (name) =>
        known.find((t) => t.teacherName === name) ?? { teacherName: name },
    );
}

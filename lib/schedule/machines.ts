import { finishedBy, occurrenceId } from "./attendance";
import type { RoutineGridEntry, SemesterData } from "./types";

/** Topic keys the student has learned, by course id. */
export type LearnedTopics = ReadonlyMap<string, ReadonlySet<string>>;

type Course = SemesterData["courses"][number];

// Each semester is one machine and each course is a part of it. The numbers
// match the balloons in the drawing (components/dashboard/machine-drawing.tsx).
// A course without an entry shows its own title.
type Part = { number: number; name: string };
const machineParts: Partial<Record<string, Partial<Record<string, Part>>>> = {
  "2-2": {
    "MTE 2205": { number: 1, name: "Gripper sensor" },
    "EEE 2287": { number: 2, name: "Joint motors" },
    "EEE 2297": { number: 3, name: "Controller" },
    "ME 2255": { number: 4, name: "Frame and links" },
    "Math 2227": { number: 5, name: "Motion path" },
    "MTE 2206": { number: 6, name: "Camera" },
    "MTE 2210": { number: 7, name: "Digital twin" },
    "EEE 2288": { number: 8, name: "Motor drive" },
    "ME 2256": { number: 9, name: "Workpiece" },
  },
};

export function courseTopics(course: Course | undefined) {
  return course?.chapters?.flatMap((chapter) => chapter.topics) ?? [];
}

export function courseHref(course: Course) {
  return (
    (course.type === "lab" ? "/dashboard/sessionals" : "/dashboard/theories") +
    "?course=" +
    encodeURIComponent(course.code)
  );
}

/**
 * A theory fills with the topics the student has learned. A sessional has no
 * topics of its own, so it fills with the lab classes the student attended.
 */
export function buildMachine(
  data: SemesterData,
  learned: LearnedTopics,
  /** Every class of the semester for this student's group. */
  classes: RoutineGridEntry[],
  now: Date,
) {
  const { level } = data.semester;
  const missed = new Set(
    data.attendance
      ?.filter((row) => !row.present)
      .map((row) => row.courseId + row.occurrence),
  );
  function labs(courseId: string) {
    const all = classes.filter((e) => e.courseId === courseId && !e.labFinal);
    const attended = all.filter(
      (e) => finishedBy(e, now) && !missed.has(courseId + occurrenceId(e)),
    );
    return { done: attended.length, total: all.length };
  }
  function topicCount(course: Course) {
    const topics = courseTopics(course);
    const known = learned.get(course.id);
    return {
      done: topics.filter((topic) => known?.has(topic.key)).length,
      total: topics.length,
    };
  }
  const rows = data.courses.map((course) => {
    const part = machineParts[level]?.[course.code];
    const lab = course.type === "lab";
    return {
      id: course.id,
      href: courseHref(course),
      number: part?.number ?? null,
      name: part?.name ?? course.title,
      code: course.code,
      unit: lab ? ("labs" as const) : ("topics" as const),
      ...(lab ? labs(course.id) : topicCount(course)),
    };
  });
  // Numbered parts first, in balloon order. Other courses keep their order.
  rows.sort((a, b) => (a.number ?? Infinity) - (b.number ?? Infinity) || 0);
  const sum = (unit: "topics" | "labs") =>
    rows
      .filter((row) => row.unit === unit)
      .reduce(
        (all, row) => ({
          done: all.done + row.done,
          total: all.total + row.total,
        }),
        { done: 0, total: 0 },
      );
  return { level, rows, topics: sum("topics"), labs: sum("labs") };
}
export type Machine = ReturnType<typeof buildMachine>;

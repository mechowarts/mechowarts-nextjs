import type { SemesterData } from "./types";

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

export function buildMachine(data: SemesterData, learned: LearnedTopics) {
  const { level } = data.semester;
  const rows = data.courses.map((course) => {
    const part = machineParts[level]?.[course.code];
    const topics = courseTopics(course);
    const known = learned.get(course.id);
    return {
      id: course.id,
      href: courseHref(course),
      number: part?.number ?? null,
      name: part?.name ?? course.title,
      code: course.code,
      done: topics.filter((topic) => known?.has(topic.key)).length,
      total: topics.length,
    };
  });
  // Numbered parts first, in balloon order. Other courses keep their order.
  rows.sort((a, b) => (a.number ?? Infinity) - (b.number ?? Infinity) || 0);
  return {
    level,
    rows,
    done: rows.reduce((sum, row) => sum + row.done, 0),
    total: rows.reduce((sum, row) => sum + row.total, 0),
  };
}
export type Machine = ReturnType<typeof buildMachine>;

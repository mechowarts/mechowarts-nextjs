"use client";

import { useRouter } from "next/navigation";
import Choice from "@/components/shared/choice";
import { NOTES } from "@/lib/notes/words";
import type { CourseOption } from "@/lib/schedule/curriculum";
import { levels } from "@/lib/schedule/topics";

/** Narrows the list to a semester, then to one of its courses. */
export default function NoteFilters({
  courses,
  level = "",
  course = "",
}: {
  courses: CourseOption[];
  level?: string;
  course?: string;
}) {
  const router = useRouter();
  const show = (filter: { level?: string; course?: string }) => {
    const query = new URLSearchParams(
      Object.entries(filter).filter(([, value]) => value),
    );
    router.push(NOTES + (query.size ? "?" + query : ""));
  };
  return (
    <div className="flex flex-wrap gap-2" data-guide="note-filters">
      <Choice
        label="Semester"
        value={level}
        options={[["", "All semesters"], ...levels.map((l) => [l, l] as const)]}
        onChange={(level) => show({ level })}
      />
      {level && (
        <Choice
          label="Course"
          className="max-w-full"
          value={course}
          options={[
            ["", "All courses"],
            ...courses
              .filter((c) => c.level === level)
              .map((c) => [c.code, c.title] as const),
          ]}
          onChange={(course) => show({ level, course })}
        />
      )}
    </div>
  );
}

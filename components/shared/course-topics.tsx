"use client";

import { useId, useState } from "react";
import Choice from "@/components/shared/choice";
import { Label } from "@/components/ui/label";
import type { CourseOption } from "@/lib/schedule/curriculum";
import { levels } from "@/lib/schedule/topics";

/** Things to tick in a form, in a list that scrolls when it is long. */
export function TickList({
  legend,
  options,
  chosen,
  onChange,
}: {
  legend: string;
  /** Nothing while they are on their way. */
  options: { value: string; label: string }[] | null;
  chosen: string[];
  onChange: (chosen: string[]) => void;
}) {
  if (options && !options.length) return null;
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      {options ? (
        <div className="border-line divide-line max-h-60 divide-y overflow-y-auto overscroll-contain border-y">
          {options.map(({ value, label }) => (
            <label
              key={value}
              className="hover:bg-muted flex min-h-11 cursor-pointer items-center gap-3 py-2 pr-2 text-base"
            >
              <input
                type="checkbox"
                className="accent-action size-4 shrink-0"
                checked={chosen.includes(value)}
                onChange={(event) =>
                  onChange(
                    event.target.checked
                      ? [...chosen, value]
                      : chosen.filter((other) => other !== value),
                  )
                }
              />
              <span className="min-w-0 wrap-anywhere">{label}</span>
            </label>
          ))}
        </div>
      ) : (
        <p role="status" className="text-muted-foreground text-sm">
          Loading…
        </p>
      )}
    </fieldset>
  );
}

/** A semester, then one of its courses, then some of its topics. */
export default function CourseTopics({
  courses,
  level: now,
  course,
  onCourse,
  topics,
  chosen,
  onChosen,
}: {
  courses: CourseOption[];
  /** The semester to begin with, when no course is chosen yet. */
  level?: string;
  course: string;
  onCourse: (code: string) => void;
  /** The topics of the course. Nothing while they are on their way. */
  topics: string[] | null;
  chosen: string[];
  onChosen: (topics: string[]) => void;
}) {
  const field = useId();
  const [level, setLevel] = useState(
    courses.find((c) => c.code === course)?.level ?? now ?? levels[0],
  );
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-[9rem_minmax(0,1fr)]">
        <div className="grid gap-2">
          <Label htmlFor={field + "level"}>Semester</Label>
          <Choice
            id={field + "level"}
            label="Semester"
            className="w-full"
            value={level}
            options={levels.map((l) => [l, l] as const)}
            onChange={(next) => {
              setLevel(next);
              onCourse("");
            }}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor={field + "course"}>Course</Label>
          <Choice
            id={field + "course"}
            label="Course"
            placeholder="Choose a course"
            className="w-full"
            value={course}
            options={courses
              .filter((c) => c.level === level)
              .map((c) => [c.code, c.title] as const)}
            onChange={onCourse}
          />
        </div>
      </div>
      {course && (
        <TickList
          legend="Topics. Choose none for the whole course."
          options={
            topics && topics.map((topic) => ({ value: topic, label: topic }))
          }
          chosen={chosen}
          onChange={onChosen}
        />
      )}
    </>
  );
}

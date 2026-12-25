"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import Choice from "@/components/shared/choice";
import { questionsHref } from "@/lib/questions/marking";
import type { PracticeCourse } from "@/lib/questions/practice";

/** The course whose questions are on the page. */
export default function CoursePicker({
  courses,
  course,
  view,
}: {
  courses: PracticeCourse[];
  course: string;
  view?: string;
}) {
  const router = useRouter();
  const [, start] = useTransition();
  return (
    <Choice
      label="Course"
      value={course}
      onChange={(code) =>
        start(() => router.push(questionsHref({ course: code, view })))
      }
      options={courses.map(
        ({ code, title, level }) => [code, level + " · " + title] as const,
      )}
      className="max-w-full self-start"
    />
  );
}

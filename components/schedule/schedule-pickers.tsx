"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Choice from "@/components/shared/choice";
import type { SemesterOption, SeriesOption } from "@/lib/schedule/types";

/** What a semester is, in every list. */
export const stateLabels = {
  active: "Current",
  draft: "Draft",
  archived: "Archived",
} satisfies Record<SemesterOption["state"], string>;
/** Two semesters of one level are told apart by their session. */
export function semesterLabel(
  semester: SemesterOption,
  all: SemesterOption[] = [],
) {
  return [
    semester.level,
    all.filter(({ level }) => level === semester.level).length > 1 &&
      semester.academicSession,
    stateLabels[semester.state],
  ]
    .filter(Boolean)
    .join(" · ");
}

/** The series and semester on screen. Hidden when there is nothing to choose. */
export default function SchedulePickers({
  seriesOptions,
  selectedSeries,
  semesterOptions = [],
  selectedSemesterId,
  className,
}: {
  seriesOptions: SeriesOption[];
  selectedSeries: string;
  semesterOptions?: SemesterOption[];
  selectedSemesterId?: string | null;
  className?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function go(updates: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const key of ["semester", "week", "level", "course", "teacher"])
      params.delete(key);
    for (const [key, value] of Object.entries(updates)) params.set(key, value);
    router.push(pathname + "?" + params);
  }

  return (
    <>
      {seriesOptions.length > 1 && (
        <Choice
          label="Series"
          value={selectedSeries}
          options={seriesOptions.map((option) => [option.code, option.label])}
          onChange={(series) => go({ series })}
          className={className}
        />
      )}
      {semesterOptions.length > 1 && (
        <Choice
          label="Semester"
          value={selectedSemesterId ?? ""}
          options={semesterOptions.map((semester) => [
            semester.id,
            semesterLabel(semester, semesterOptions),
          ])}
          onChange={(semester) => go({ series: selectedSeries, semester })}
          className={className}
        />
      )}
    </>
  );
}

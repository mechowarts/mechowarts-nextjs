"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { SemesterOption, SeriesOption } from "@/lib/schedule/types";

const stateLabels = {
  active: "Current",
  draft: "Draft",
  archived: "Archived",
} satisfies Record<SemesterOption["state"], string>;
export function semesterLabel(semester: SemesterOption) {
  return semester.level + " · " + stateLabels[semester.state];
}

export default function SchedulePickers({
  seriesOptions,
  selectedSeries,
  semesterOptions = [],
  selectedSemesterId,
  compact = false,
}: {
  seriesOptions: SeriesOption[];
  selectedSeries: string;
  semesterOptions?: SemesterOption[];
  selectedSemesterId?: string | null;
  compact?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const selectedSemester = semesterOptions.find(
    (semester) => semester.id === selectedSemesterId,
  );

  const navigate = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value === null) params.delete(key);
      else params.set(key, value);
    }
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  };

  return (
    <div
      className={
        compact
          ? "flex items-center gap-2 in-data-[header-menu]:flex-col in-data-[header-menu]:items-stretch"
          : "flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-5"
      }
    >
      {seriesOptions.length > 1 ? (
        <div
          className={
            compact
              ? "w-24 in-data-[header-menu]:w-full! sm:w-28"
              : "flex min-w-[170px] flex-col gap-1.5"
          }
        >
          <Label
            className={
              compact
                ? "sr-only in-data-[header-menu]:not-sr-only in-data-[header-menu]:mb-2 in-data-[header-menu]:text-xs"
                : undefined
            }
            htmlFor="series-picker"
          >
            Series
          </Label>
          <Select
            value={selectedSeries}
            onValueChange={(value) =>
              navigate({
                series: value,
                semester: null,
                week: null,
                level: null,
                course: null,
              })
            }
          >
            <SelectTrigger
              id="series-picker"
              size={compact ? "sm" : "default"}
              className={
                compact
                  ? "w-full px-2 text-xs"
                  : "border-b-input w-full border-b px-2"
              }
            >
              <SelectValue placeholder="Select series" />
            </SelectTrigger>
            <SelectContent>
              {seriesOptions.map((option) => (
                <SelectItem key={option.code} value={option.code}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : null}

      {semesterOptions.length > 1 ? (
        <div
          className={
            compact
              ? "flex w-36 flex-col gap-1.5 in-data-[header-menu]:w-full"
              : "flex min-w-0 flex-col gap-1.5"
          }
        >
          <Label
            className={
              compact ? "sr-only in-data-[header-menu]:not-sr-only" : undefined
            }
            htmlFor="semester-picker"
          >
            Semester
          </Label>
          <Select
            value={selectedSemesterId ?? undefined}
            onValueChange={(value) =>
              navigate({ series: selectedSeries, semester: value, week: null })
            }
          >
            <SelectTrigger
              id="semester-picker"
              size={compact ? "sm" : "default"}
              className={
                compact
                  ? "w-full px-2 text-xs"
                  : "border-b-input w-full border-b px-2"
              }
            >
              <SelectValue placeholder="Select semester">
                {selectedSemester && semesterLabel(selectedSemester)}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {semesterOptions.map((semester) => (
                <SelectItem key={semester.id} value={semester.id}>
                  {semesterLabel(semester)}
                  <span className="text-muted-foreground text-xs">
                    {semester.academicSession}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : null}
    </div>
  );
}

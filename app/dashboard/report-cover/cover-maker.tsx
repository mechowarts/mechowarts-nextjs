"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { todayInDhaka } from "@/lib/schedule/dates";
import type { CoverCourse, CoverTeacher } from "@/lib/report-cover";
import { useHydrated } from "@/lib/use-hydrated";
import CoverForm from "./cover-form";

export type CoverMakerProps = {
  people: CoverTeacher[];
  /** The signed in student. Without one, people type their own details. */
  student?: {
    name: string;
    roll: string;
    department: string;
    session: string;
    courses: CoverCourse[];
  };
};

/** The form starts from what this browser remembers, so it waits for it. */
export default function CoverMaker(props: CoverMakerProps) {
  return useHydrated() ? (
    <CoverForm {...props} today={todayInDhaka()} />
  ) : (
    <Skeleton className="h-96 w-full" />
  );
}

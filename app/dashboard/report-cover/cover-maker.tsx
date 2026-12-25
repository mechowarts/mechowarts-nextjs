"use client";

import { Skeleton } from "@/components/ui/skeleton";
import type { CoverCourse, CoverTeacher } from "@/lib/report-cover";
import { useHydrated } from "@/lib/use-hydrated";
import CoverForm from "./cover-form";

export type CoverMakerProps = {
  courses: CoverCourse[];
  people: CoverTeacher[];
  name: string;
  roll: string;
  session: string;
  today: string;
};

/** The form starts from what this browser remembers, so it waits for it. */
export default function CoverMaker(props: CoverMakerProps) {
  return useHydrated() ? (
    <CoverForm {...props} />
  ) : (
    <Skeleton className="h-96 w-full" />
  );
}

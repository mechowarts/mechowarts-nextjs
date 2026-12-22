"use client";

import { useOptimistic, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
} from "@/components/ui/popover";
import { recordAttendance } from "@/lib/schedule/attendance-action";
import { occurrenceId } from "@/lib/schedule/attendance";
import type { RoutineGridEntry } from "@/lib/schedule/types";
import type { CourseInfo } from "./course-details";

export default function AttendanceButtons({
  entry,
  info,
  today,
  labeled = false,
}: {
  entry: RoutineGridEntry;
  info?: CourseInfo;
  today?: string;
  labeled?: boolean;
}) {
  const router = useRouter();
  const semesterId = info?.semesterId;
  const occurrence = occurrenceId(entry);
  const session = info?.sessions?.find((item) => item.id === occurrence);
  const [pending, startTransition] = useTransition();
  const [present, setPresent] = useOptimistic(session?.present !== false);
  const [error, setError] = useState("");
  if (
    !today ||
    !semesterId ||
    !session ||
    entry.kind === "test" ||
    entry.date > today
  )
    return null;

  const Icon = present ? Check : X;
  const label = present ? "Present" : "Absent";
  const action = present ? "Mark absent" : "Mark present";

  function toggle() {
    if (!semesterId) return;
    setError("");
    startTransition(async () => {
      setPresent(!present);
      try {
        const result = await recordAttendance({
          semesterId,
          courseId: entry.courseId,
          occurrence,
          present: present ? false : null,
        });
        if (!result.ok) setError(result.error ?? "Could not save attendance.");
        else startTransition(() => router.refresh());
      } catch {
        setError("Could not save attendance. Try again.");
      }
    });
  }

  return (
    <Popover
      open={!!error}
      onOpenChange={(open) => {
        if (!open) setError("");
      }}
    >
      <PopoverAnchor asChild>
        <div
          role="group"
          aria-label={
            "Attendance for " +
            entry.courseCode +
            " " +
            entry.date +
            " P" +
            entry.firstPeriod
          }
          aria-busy={pending}
          className="bg-background/80 relative z-20 inline-flex shrink-0 items-center rounded-lg shadow-xs"
        >
          <Button
            type="button"
            aria-label={`${label} � ${entry.courseCode} � ${entry.date} P${entry.firstPeriod}. ${action}`}
            title={action}
            disabled={pending}
            onClick={toggle}
            variant={present ? "default" : "destructive"}
            size={labeled ? "xs" : "icon-xs"}
          >
            <Icon className="size-4" aria-hidden />
            {labeled && label}
          </Button>
        </div>
      </PopoverAnchor>
      <PopoverContent
        role="alert"
        className="text-destructive w-56 p-3 text-xs"
      >
        {error}
      </PopoverContent>
    </Popover>
  );
}

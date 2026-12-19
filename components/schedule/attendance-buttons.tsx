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
  const [present, setPresent] = useOptimistic(session?.present ?? null);
  const [error, setError] = useState("");
  if (
    !today ||
    !semesterId ||
    !session ||
    entry.kind === "test" ||
    entry.date > today
  )
    return null;

  function save(value: boolean) {
    if (!semesterId) return;
    const next = present === value ? null : value;
    setError("");
    startTransition(async () => {
      setPresent(next);
      try {
        const result = await recordAttendance({
          semesterId,
          courseId: entry.courseId,
          occurrence,
          present: next,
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
          {[true, false].map((value) => {
            const Icon = value ? Check : X;
            const label = value ? "Present" : "Absent";
            const selected = present === value;
            return (
              <Button
                type="button"
                key={label}
                aria-pressed={selected}
                aria-label={
                  label +
                  " · " +
                  entry.courseCode +
                  " · " +
                  entry.date +
                  " P" +
                  entry.firstPeriod
                }
                title={
                  selected ? "Clear attendance" : "Mark " + label.toLowerCase()
                }
                disabled={pending}
                onClick={() => save(value)}
                variant={selected ? "default" : "ghost"}
                size={labeled ? "xs" : "icon-xs"}
                className={
                  selected && !value
                    ? "bg-destructive hover:bg-destructive/90 text-white"
                    : undefined
                }
              >
                <Icon className="size-4" aria-hidden />
                {labeled && label}
              </Button>
            );
          })}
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

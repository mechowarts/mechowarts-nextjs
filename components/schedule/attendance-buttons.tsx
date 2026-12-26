"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
} from "@/components/ui/popover";
import { recordAttendance } from "@/lib/schedule/attendance-action";
import { occurrenceId } from "@/lib/schedule/attendance";
import { formatShortDate } from "@/lib/schedule/dates";
import type { RoutineGridEntry } from "@/lib/schedule/types";
import { cn } from "@/lib/utils";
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
  const saved = session?.present !== false;
  // Plain state, not a transition: a transition stays pending until the
  // refreshed page arrives, which could leave the button disabled for good.
  const [pending, setPending] = useState(false);
  const [draft, setDraft] = useState<{ id: string; present: boolean }>();
  const present = draft?.id === occurrence ? draft.present : saved;
  const [error, setError] = useState("");
  // The choice shows at once and gives way once the refreshed page agrees.
  if (draft && !pending && (draft.id !== occurrence || draft.present === saved))
    setDraft(undefined);
  if (
    !today ||
    !semesterId ||
    !session ||
    entry.kind === "test" ||
    entry.date > today ||
    session.started === false
  )
    return null;

  const Icon = present ? Check : X;
  const label = present ? "Present" : "Absent";
  const action = present ? "Mark absent" : "Mark present";
  const variant = present ? "secondary" : "destructive";
  const button = {
    type: "button" as const,
    "aria-label": `${label} · ${entry.courseCode} · ${formatShortDate(entry.date)} P${entry.firstPeriod}. ${action}`,
    title: action,
    disabled: pending,
    onClick: toggle,
  };
  const icon = <Icon className="size-4" aria-hidden />;

  async function toggle() {
    if (!semesterId || pending) return;
    setError("");
    setPending(true);
    setDraft({ id: occurrence, present: !present });
    const fail = (message: string) => {
      setDraft({ id: occurrence, present });
      setError(message);
    };
    try {
      const result = await recordAttendance({
        semesterId,
        courseId: entry.courseId,
        occurrence,
        present: present ? false : null,
      });
      if (result.ok) router.refresh();
      else fail(result.error ?? "Could not save attendance.");
    } catch {
      fail("Could not save attendance. Try again.");
    } finally {
      setPending(false);
    }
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
          data-guide="attendance"
          aria-label={
            "Attendance for " +
            entry.courseCode +
            " " +
            formatShortDate(entry.date) +
            " P" +
            entry.firstPeriod
          }
          aria-busy={pending}
          className="pointer-events-auto relative inline-flex shrink-0 items-center"
        >
          {labeled ? (
            <Button {...button} variant={variant} size="xs">
              {icon}
              {label}
            </Button>
          ) : (
            // The mark is small, but a thumb gets 44px around it.
            <button
              {...button}
              className="group/mark -mx-2 -mt-3 -mb-1 px-2 pt-3 pb-1 outline-none disabled:opacity-50 lg:m-0 lg:p-0"
            >
              <span
                className={cn(
                  buttonVariants({ variant, size: "icon-xs" }),
                  "bg-background group-focus-visible/mark:ring-primary group-focus-visible/mark:ring-2",
                  present
                    ? "border-border group-hover/mark:border-input"
                    : "border-destructive",
                )}
              >
                {icon}
              </span>
            </button>
          )}
        </div>
      </PopoverAnchor>
      <PopoverContent
        role="alert"
        className="text-destructive w-56 p-3 text-sm"
      >
        {error}
      </PopoverContent>
    </Popover>
  );
}

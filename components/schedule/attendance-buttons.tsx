"use client";

import { useState } from "react";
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
import { formatShortDate } from "@/lib/schedule/dates";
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
    entry.date > today
  )
    return null;

  const Icon = present ? Check : X;
  const label = present ? "Present" : "Absent";
  const action = present ? "Mark absent" : "Mark present";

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
          className="bg-background/80 relative z-10 inline-flex shrink-0 items-center rounded-lg shadow-xs"
        >
          <Button
            type="button"
            aria-label={`${label} · ${entry.courseCode} · ${formatShortDate(entry.date)} P${entry.firstPeriod}. ${action}`}
            title={action}
            disabled={pending}
            onClick={toggle}
            variant={present ? "secondary" : "destructive"}
            size={labeled ? "xs" : "icon-xs"}
          >
            <Icon className="size-4" aria-hidden />
            {labeled && label}
          </Button>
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

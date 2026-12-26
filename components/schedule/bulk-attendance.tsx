"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { occurrenceId } from "@/lib/schedule/attendance";
import { recordAttendanceBatch } from "@/lib/schedule/attendance-action";
import { formatShortDate } from "@/lib/schedule/dates";
import { labLabels } from "@/lib/schedule/groups";
import type { RoutineGridEntry } from "@/lib/schedule/types";
import type { CourseInfo } from "./course-details";
import ActionError from "./action-error";
import { useScheduleAction } from "./use-schedule-action";

export default function BulkAttendance({
  entries,
  courseInfo,
  today,
  fallback,
}: {
  entries: RoutineGridEntry[];
  courseInfo: Record<string, CourseInfo>;
  today?: string;
  fallback: string;
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(new Set<string>());
  const action = useScheduleAction();
  const rows = entries
    .flatMap((entry) => {
      const info = courseInfo[entry.courseId];
      if (
        !today ||
        entry.date > today ||
        entry.kind === "test" ||
        !info?.semesterId
      )
        return [];
      const occurrence = occurrenceId(entry);
      const session = info.sessions?.find((item) => item.id === occurrence);
      return session && session.started !== false
        ? [
            {
              entry,
              occurrence,
              present: session.present,
              semesterId: info.semesterId,
            },
          ]
        : [];
    })
    .sort(
      (left, right) =>
        right.entry.date.localeCompare(left.entry.date) ||
        left.entry.firstPeriod - right.entry.firstPeriod,
    );
  const semesterId = rows[0]?.semesterId;
  if (!semesterId) return fallback;
  const days = new Map<string, typeof rows>();
  for (const row of rows) {
    const date = row.entry.date;
    if (!days.has(date)) days.set(date, []);
    days.get(date)?.push(row);
  }
  const chosen = rows.filter((row) => selected.has(row.occurrence));
  // Default present: no "unmarked" state; undefined present counts as present.
  function toggle(items: typeof rows) {
    const next = new Set(selected);
    const remove = items.every((item) => selected.has(item.occurrence));
    for (const item of items) {
      if (remove) next.delete(item.occurrence);
      else next.add(item.occurrence);
    }
    setSelected(next);
  }
  const markAbsent = chosen.some((row) => row.present !== false);
  function save() {
    void action.run(
      () =>
        recordAttendanceBatch({
          semesterId,
          classes: chosen.map(({ entry, occurrence }) => ({
            courseId: entry.courseId,
            occurrence,
          })),
          present: markAbsent ? false : null,
        }),
      () => setOpen(false),
    );
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (action.pending) return;
        setOpen(value);
        setSelected(new Set());
        action.setError(null);
      }}
    >
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="xs"
          className="text-action h-full w-full px-1 text-sm"
          aria-label="Mark attendance in bulk"
        >
          Attendance
        </Button>
      </DialogTrigger>
      <DialogContent className="flex flex-col gap-3 sm:max-w-lg">
        <div className="space-y-1 pr-7">
          <DialogTitle>Mark attendance</DialogTitle>
          <DialogDescription>
            The classes of this view that have started. You count as present in
            all of them. Tick the ones you missed, or an absent one to take it
            back.
          </DialogDescription>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="xs"
            variant="outline"
            disabled={action.pending}
            onClick={() => toggle(rows)}
          >
            {chosen.length === rows.length ? "Deselect all" : "Select all"}
          </Button>
          <Button
            size="xs"
            variant="outline"
            disabled={action.pending}
            onClick={() => setSelected(new Set())}
          >
            Clear selection
          </Button>
          <span
            className="text-muted-foreground ml-auto text-sm"
            aria-live="polite"
          >
            {chosen.length} selected
          </span>
        </div>
        <div className="border-line divide-line min-h-0 overflow-y-auto border-y">
          {[...days].map(([date, items]) => {
            const count = items.filter((row) =>
              selected.has(row.occurrence),
            ).length;
            return (
              <section key={date}>
                <label className="border-line flex cursor-pointer items-center gap-3 px-3 py-2 text-sm font-semibold max-lg:min-h-11">
                  <Checkbox
                    disabled={action.pending}
                    checked={
                      count === items.length ||
                      (count ? "indeterminate" : false)
                    }
                    onCheckedChange={() => toggle(items)}
                  />
                  {items[0].entry.day}, {formatShortDate(date)}
                </label>
                {items.map((row) => {
                  const { entry, occurrence, present } = row;
                  return (
                    <label
                      key={occurrence}
                      className="hover:bg-muted/50 flex cursor-pointer items-center gap-3 px-3 py-2 text-sm max-lg:min-h-11"
                    >
                      <Checkbox
                        disabled={action.pending}
                        checked={selected.has(occurrence)}
                        onCheckedChange={() => toggle([row])}
                      />
                      <span className="text-muted-foreground text-sm">
                        P{entry.firstPeriod}
                      </span>
                      <span className="font-medium">
                        {entry.courseCode}
                        {entry.labGroup && " · " + labLabels[entry.labGroup]}
                      </span>
                      <span className="text-muted-foreground ml-auto text-sm">
                        {present === false ? "Absent" : "Present"}
                      </span>
                    </label>
                  );
                })}
              </section>
            );
          })}
        </div>
        <ActionError error={action.error} />
        <div className="flex flex-wrap justify-end gap-2">
          <Button
            size="sm"
            disabled={action.pending || !chosen.length}
            onClick={save}
          >
            {action.pending
              ? "Saving…"
              : chosen.length && !markAbsent
                ? "Mark present"
                : "Mark absent"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

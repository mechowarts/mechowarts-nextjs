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
      return session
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
  const unmarked = rows.filter((row) => row.present === undefined);
  function toggle(items: typeof rows) {
    const next = new Set(selected);
    const remove = items.every((item) => selected.has(item.occurrence));
    for (const item of items) {
      if (remove) next.delete(item.occurrence);
      else next.add(item.occurrence);
    }
    setSelected(next);
  }
  function save(present: boolean | null) {
    void action.run(
      () =>
        recordAttendanceBatch({
          semesterId,
          classes: chosen.map(({ entry, occurrence }) => ({
            courseId: entry.courseId,
            occurrence,
          })),
          present,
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
          variant="secondary"
          size="xs"
          className="text-primary w-full px-1 text-xs tracking-normal normal-case"
          aria-label="Mark attendance in bulk"
        >
          Attendance
        </Button>
      </DialogTrigger>
      <DialogContent className="flex max-h-[85dvh] flex-col gap-3 sm:max-w-lg">
        <div className="space-y-1 pr-7">
          <DialogTitle>Mark attendance</DialogTitle>
          <DialogDescription>
            Classes through today in this view. Select a day or choose classes
            across dates.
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
            disabled={action.pending || !unmarked.length}
            onClick={() =>
              setSelected(new Set(unmarked.map((row) => row.occurrence)))
            }
          >
            Unmarked only ({unmarked.length})
          </Button>
          <span
            className="text-muted-foreground ml-auto text-xs"
            aria-live="polite"
          >
            {chosen.length} selected
          </span>
        </div>
        <div className="min-h-0 overflow-y-auto rounded-xl border">
          {[...days].map(([date, items]) => {
            const count = items.filter((row) =>
              selected.has(row.occurrence),
            ).length;
            return (
              <section key={date}>
                <label className="bg-muted flex cursor-pointer items-center gap-3 px-3 py-2 text-xs font-semibold">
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
                      className="hover:bg-muted/50 flex cursor-pointer items-center gap-3 px-3 py-2 text-sm"
                    >
                      <Checkbox
                        disabled={action.pending}
                        checked={selected.has(occurrence)}
                        onCheckedChange={() => toggle([row])}
                      />
                      <span className="text-muted-foreground text-xs">
                        P{entry.firstPeriod}
                      </span>
                      <span className="font-medium">
                        {entry.courseCode}
                        {entry.labGroup && " · " + labLabels[entry.labGroup]}
                      </span>
                      <span className="text-muted-foreground ml-auto text-xs">
                        {present === undefined
                          ? "Unmarked"
                          : present
                            ? "Present"
                            : "Absent"}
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
            variant="ghost"
            disabled={
              action.pending || !chosen.some((row) => row.present !== undefined)
            }
            onClick={() => save(null)}
          >
            Clear
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={action.pending || !chosen.length}
            onClick={() => save(false)}
          >
            Absent
          </Button>
          <Button
            size="sm"
            disabled={action.pending || !chosen.length}
            onClick={() => save(true)}
          >
            {action.pending ? "Saving…" : "Present"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

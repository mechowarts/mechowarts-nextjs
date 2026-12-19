"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  attendanceStats,
  occurrenceId,
  type Session,
} from "@/lib/schedule/attendance";
import { recordAttendance } from "@/lib/schedule/attendance-action";
import { groupsOverlap } from "@/lib/schedule/groups";
import type { LabGroup, RoutineGridEntry } from "@/lib/schedule/types";
import ActionError from "./action-error";
import { useScheduleAction } from "./use-schedule-action";

export type CourseInfo = {
  credits?: string | null;
  photos: Record<string, string | undefined>;
  semesterId?: string;
  periods?: string[];
  sessions?: (Session & { group?: LabGroup | null })[];
  tests?: {
    id: string;
    slot: number;
    date: string | null;
    week: number | null;
    topics: string | null;
    score: string | null;
  }[];
};

export default function CourseDetails({
  entry,
  info,
  today,
  onEdit,
}: {
  entry: RoutineGridEntry;
  info: CourseInfo;
  today: string;
  onEdit?: () => void;
}) {
  const action = useScheduleAction();
  const [goal, setGoal] = useState("50");
  const sessions =
    info.sessions?.filter((session) =>
      groupsOverlap(entry.labGroup, session.group),
    ) ?? [];
  const current = sessions.find(
    (session) => session.id === occurrenceId(entry),
  );
  const target = Number(goal);
  const stats = attendanceStats(sessions, today, target);
  const semesterId = info.semesterId;
  const tests = [...(info.tests ?? [])].sort(
    (left, right) =>
      (left.date ?? "9999").localeCompare(right.date ?? "9999") ||
      left.slot - right.slot,
  );
  return (
    <>
      {onEdit && (
        <Button variant="outline" onClick={onEdit}>
          Edit entry
        </Button>
      )}
      {!!info.periods?.length && (
        <section className="space-y-2 border-t pt-3 text-sm">
          <h3 className="font-semibold">Weekly routine</h3>
          <div className="flex flex-wrap gap-2">
            {[...new Set(info.periods)].map((period) => (
              <span
                key={period}
                className="bg-muted rounded-md px-2 py-1 text-xs"
              >
                {period}
              </span>
            ))}
          </div>
        </section>
      )}
      {current && (
        <section className="bg-primary/5 space-y-3 rounded-xl border p-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">My attendance</h3>
            <span className="text-muted-foreground text-xs">
              Private · {sessions.length} scheduled
            </span>
          </div>
          {semesterId &&
            (entry.date > today ? (
              <p>Mark attendance on {entry.date}.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {[true, false, null].map((value) => (
                  <Button
                    key={String(value)}
                    size="sm"
                    variant={current.present === value ? "default" : "outline"}
                    aria-pressed={
                      value === null ? undefined : current.present === value
                    }
                    disabled={
                      action.pending || (current.present ?? null) === value
                    }
                    onClick={() =>
                      action.run(() =>
                        recordAttendance({
                          semesterId,
                          courseId: entry.courseId,
                          occurrence: current.id,
                          present: value,
                        }),
                      )
                    }
                  >
                    {value === null ? "Clear" : value ? "Present" : "Absent"}
                  </Button>
                ))}
              </div>
            ))}
          <ActionError error={action.error} />
          <div aria-live="polite" className="space-y-1 tabular-nums">
            <p className="font-medium">
              {stats.attended} attended · {stats.recorded - stats.attended}{" "}
              absent · {stats.unmarked} unmarked
            </p>
            <p>
              {stats.rate === null
                ? "No attendance recorded yet."
                : (100 * stats.rate).toFixed(1) +
                  "% recorded · " +
                  (10 * stats.rate).toFixed(1) +
                  " / 10 estimated marks"}
            </p>
          </div>
          <label className="flex items-center gap-2">
            Exam attendance target
            <Input
              className="h-8 w-20"
              type="number"
              min={1}
              max={100}
              value={goal}
              onChange={(event) => setGoal(event.target.value)}
            />{" "}
            %
          </label>
          {Number.isInteger(target) && target >= 1 && target <= 100 ? (
            <p className="text-primary font-medium">
              {stats.needed > stats.future
                ? stats.unmarked
                  ? "Check unmarked classes first. Future classes alone won’t reach this target."
                  : "Even attending all remaining classes won’t reach this target."
                : "Attend " +
                  stats.needed +
                  " of " +
                  stats.future +
                  " remaining · Can miss " +
                  stats.canMiss +
                  " at this target."}
            </p>
          ) : (
            <p>Enter a whole percentage from 1 to 100.</p>
          )}
          <p className="text-muted-foreground text-xs">
            Planning only, not official RUET eligibility. Unmarked classes
            through today count as missed for planning. Estimated marks use
            recorded attendance × 10. Confirm the cutoff and grading scale with
            your department.
          </p>
        </section>
      )}
      {!!tests.length && (
        <section className="space-y-2 text-sm">
          <h3 className="font-semibold">Class tests</h3>
          {tests.map((test) => {
            const past = test.date && test.date < today;
            return (
              <div className="rounded-lg border p-3" key={test.id}>
                <div className="flex flex-wrap justify-between gap-1 font-medium">
                  <span>
                    CT {test.slot} ·{" "}
                    {past
                      ? "Past"
                      : test.date === today
                        ? "Today"
                        : test.date
                          ? "Upcoming"
                          : "Planned"}
                  </span>
                  <span>
                    {test.score ?? (past ? "No mark recorded" : "Out of 20")}
                  </span>
                </div>
                <p className="text-muted-foreground mt-1 break-words">
                  {test.date ??
                    (test.week ? "Week " + test.week : "Date pending")}{" "}
                  · {test.topics || "Topic pending"}
                </p>
              </div>
            );
          })}
        </section>
      )}
    </>
  );
}

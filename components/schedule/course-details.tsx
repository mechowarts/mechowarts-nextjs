"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  attendanceStats,
  occurrenceId,
  type Session,
} from "@/lib/schedule/attendance";
import { ChevronDown } from "lucide-react";
import { groupsOverlap } from "@/lib/schedule/groups";
import type {
  LabGroup,
  PrivateMark,
  RoutineGridEntry,
} from "@/lib/schedule/types";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import ResultEntry from "./result-entry";
import AttendanceButtons from "./attendance-buttons";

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
    slideCount?: number | null;
    result: PrivateMark | null;
    canMark: boolean;
  }[];
};

export function CalendarMarks({
  test,
  fallback,
}: {
  test: NonNullable<CourseInfo["tests"]>[number];
  fallback?: string;
}) {
  const [open, setOpen] = useState(false);
  const result = test.result;
  const score =
    result?.state === "absent"
      ? "Absent"
      : result?.scoreCents != null
        ? result.scoreCents / 100 + " / 20"
        : null;
  if (!test.canMark)
    return score || fallback ? <span>{score ?? fallback}</span> : null;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          size="xs"
          variant="secondary"
          className="text-primary relative z-20 px-2 text-xs"
          aria-label={(score ? "Edit" : "Add") + " marks for CT " + test.slot}
        >
          {score ?? "Add marks"}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[min(24rem,calc(100vw-2rem))] space-y-2 p-3"
        align="end"
      >
        <h3 className="text-sm font-semibold">
          CT {test.slot} · Private marks
        </h3>
        <ResultEntry
          kind="test"
          assessmentId={test.id}
          result={result}
          close={() => setOpen(false)}
        />
      </PopoverContent>
    </Popover>
  );
}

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
  const [goal, setGoal] = useState("90");
  const sessions =
    info.sessions?.filter((session) =>
      groupsOverlap(entry.labGroup, session.group),
    ) ?? [];
  const current = sessions.find(
    (session) => session.id === occurrenceId(entry),
  );
  const target = Number(goal);
  const stats = attendanceStats(sessions, today, target);
  const tests = [...(info.tests ?? [])].sort(
    (left, right) =>
      (left.date ?? "9999").localeCompare(right.date ?? "9999") ||
      left.slot - right.slot,
  );
  return (
    <>
      <div className="flex flex-wrap items-center gap-1.5">
        {[...new Set(info.periods)].map((period) => (
          <span
            key={period}
            className="bg-muted rounded-md px-2 py-1 text-xs font-medium"
          >
            {period}
          </span>
        ))}
        {onEdit && (
          <Button
            className="ml-auto"
            size="xs"
            variant="outline"
            onClick={onEdit}
          >
            Edit entry
          </Button>
        )}
      </div>
      {current && (
        <section className="bg-primary/5 space-y-2 rounded-xl border p-3 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <h3 className="font-semibold">My attendance</h3>
            <AttendanceButtons
              entry={entry}
              info={info}
              today={today}
              labeled
            />
          </div>
          <dl
            aria-live="polite"
            className="grid grid-cols-3 gap-2 py-1 tabular-nums"
          >
            {[
              ["Attended", stats.attended + " / " + stats.recorded],
              [
                "Attendance",
                stats.rate === null ? "—" : (stats.rate * 100).toFixed(1) + "%",
              ],
              [
                "Est. marks",
                stats.rate === null
                  ? "—"
                  : (stats.rate * 10).toFixed(1) + " / 10",
              ],
            ].map(([label, value]) => (
              <div key={label} className="flex flex-col-reverse">
                <dt className="text-muted-foreground text-xs">{label}</dt>
                <dd className="text-base font-semibold tracking-tight sm:text-lg">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="text-muted-foreground text-xs">
            {stats.recorded - stats.attended} absent · {stats.unmarked} unmarked
            · {sessions.length} scheduled
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-2">
            <label className="flex items-center gap-1.5 text-xs">
              Target
              <Input
                className="bg-background h-7 w-16 px-2 text-sm"
                type="number"
                min={1}
                max={100}
                value={goal}
                onChange={(event) => setGoal(event.target.value)}
              />
              %
            </label>
            <p className="text-primary text-xs font-semibold">
              {!Number.isInteger(target) || target < 1 || target > 100
                ? "Enter 1–100%."
                : stats.needed > stats.future
                  ? stats.unmarked
                    ? "Check unmarked classes to reassess this target."
                    : "Target out of reach this semester."
                  : "Attend " +
                    stats.needed +
                    " of " +
                    stats.future +
                    " left · Can miss " +
                    stats.canMiss}
            </p>
          </div>
          <details className="text-muted-foreground text-xs">
            <summary className="cursor-pointer">
              Estimate only · How it works
            </summary>
            <p className="mt-1">
              Private, not official RUET eligibility. Marks use recorded
              attendance × 10. The target treats unmarked classes through today
              as missed. Confirm the rules with your department.
            </p>
          </details>
        </section>
      )}
      {!!tests.length && (
        <details open={!current} className="group rounded-xl border text-sm">
          <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2.5 font-semibold">
            Class tests{" "}
            <span className="text-muted-foreground text-xs">
              {tests.length}
            </span>
            <ChevronDown
              className="ml-auto size-4 transition-transform group-open:rotate-180"
              aria-hidden
            />
          </summary>
          <div className="divide-y border-t">
            {tests.map((test) => {
              const past = test.date && test.date < today;
              return (
                <div className="px-3 py-2 text-xs" key={test.id}>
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
                    <CalendarMarks
                      test={test}
                      fallback={past ? "No mark recorded" : "Out of 20"}
                    />
                  </div>
                  <p className="text-muted-foreground mt-1 break-words">
                    {test.date ??
                      (test.week ? "Week " + test.week : "Date pending")}{" "}
                    · {test.topics || "Topic pending"}
                    {test.slideCount != null &&
                      " · " +
                        test.slideCount +
                        (test.slideCount === 1 ? " slide" : " slides") +
                        " to study"}
                  </p>
                </div>
              );
            })}
          </div>
        </details>
      )}
    </>
  );
}

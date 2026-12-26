"use client";
import { useState } from "react";
import { Check, Plus, Send } from "lucide-react";
import { ToolbarActions } from "@/components/shared/toolbar";
import { Button } from "@/components/ui/button";
import {
  deleteCalendarChangeAction,
  publishSectionAction,
  saveClassTestAction,
} from "@/lib/schedule/actions";
import { savedTest } from "@/lib/schedule/class-tests";
import type {
  SemesterData,
  Vacation,
  RoutineGridEntry,
  ScheduleDayName,
} from "@/lib/schedule/types";
import {
  weekStartFor,
  dayNameForDate,
  isSchoolDay,
} from "@/lib/schedule/dates";
import RoutineGrid, { type GridData } from "./routine-grid";
import ActionError from "./action-error";
import RoutineEntryDialog from "./routine-entry-dialog";
import { useScheduleAction } from "./use-schedule-action";

export default function ClassRoutineActions({
  data,
  seriesCode,
  grid,
}: {
  data: SemesterData;
  seriesCode: string;
  grid: GridData;
}) {
  const [editor, setEditor] = useState<{
    vacation?: Vacation;
    originalStart?: string;
    entry?: RoutineGridEntry;
    day?: ScheduleDayName;
    firstPeriod?: number;
    from?: HTMLElement | null;
  } | null>(null);
  const action = useScheduleAction(String(data.semester.version));
  const [published, setPublished] = useState(false);
  function restore({ cancelled: id }: RoutineGridEntry) {
    const base = {
      semesterId: data.semester.id,
      seriesCode,
      expectedVersion: data.semester.version,
    };
    const test = data.classTests.find((test) => test.id === id);
    void action.run(() =>
      test
        ? saveClassTestAction({
            ...savedTest(test),
            ...base,
            state: "confirmed",
            cancellationNotice: null,
          })
        : deleteCalendarChangeAction({ ...base, id: id! }),
    );
  }
  return (
    <>
      <ToolbarActions>
        {published && (
          <p role="status" className="flex items-center gap-1.5 text-sm">
            <Check aria-hidden className="text-action size-4" />
            Published
          </p>
        )}
        {!data.semester.routinePublishedAt && !published && (
          <Button
            variant="outline"
            disabled={action.pending}
            onClick={() =>
              action.run(
                () =>
                  publishSectionAction({
                    semesterId: data.semester.id,
                    seriesCode,
                    section: "routine",
                    expectedVersion: data.semester.version,
                  }),
                () => setPublished(true),
              )
            }
          >
            <Send aria-hidden />
            Publish timetable
          </Button>
        )}
        <Button
          aria-label="Add entry"
          onClick={() => {
            const day = dayNameForDate(grid.date ?? grid.weekStart);
            setEditor({ day: isSchoolDay(day) ? day : undefined });
          }}
        >
          <Plus aria-hidden />
          <span>
            Add<span className="max-sm:hidden"> entry</span>
          </span>
        </Button>
      </ToolbarActions>
      <ActionError error={action.error} />
      <RoutineGrid
        {...grid}
        onVacation={(vacation, originalStart) =>
          setEditor({ vacation, originalStart })
        }
        onEdit={(entry, from) =>
          setEditor({
            entry,
            day: entry.day,
            firstPeriod: entry.firstPeriod || undefined,
            from,
          })
        }
        onRestore={restore}
        onAdd={(day, firstPeriod) => setEditor({ day, firstPeriod })}
      />
      {editor && (
        <RoutineEntryDialog
          data={data}
          initial={editor}
          weekStart={
            editor.entry ? weekStartFor(editor.entry.date) : grid.weekStart
          }
          close={() => setEditor(null)}
        />
      )}
    </>
  );
}

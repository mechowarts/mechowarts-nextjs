"use client";
import { useState } from "react";
import { Plus, Send } from "lucide-react";
import HeaderActions from "@/components/dashboard/header-actions";
import { Button } from "@/components/ui/button";
import { publishSectionAction } from "@/lib/schedule/actions";
import type {
  SemesterData,
  Vacation,
  RoutineGridEntry,
  ScheduleDayName,
} from "@/lib/schedule/types";
import HeaderTool from "@/components/dashboard/header-tool";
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
  } | null>(null);
  const action = useScheduleAction();
  return (
    <>
      <HeaderActions>
        <HeaderTool label="Add entry">
          <Button
            size="icon-sm"
            aria-label="Add entry"
            onClick={() => {
              const day = dayNameForDate(grid.date ?? grid.weekStart);
              setEditor({ day: isSchoolDay(day) ? day : undefined });
            }}
          >
            <Plus />
          </Button>
        </HeaderTool>
        {!data.semester.routinePublishedAt && (
          <HeaderTool label="Publish routine">
            <Button
              size="icon-sm"
              variant="outline"
              aria-label="Publish routine"
              disabled={action.pending}
              onClick={() =>
                action.run(() =>
                  publishSectionAction({
                    semesterId: data.semester.id,
                    seriesCode,
                    section: "routine",
                    expectedVersion: data.semester.version,
                  }),
                )
              }
            >
              <Send />
            </Button>
          </HeaderTool>
        )}
      </HeaderActions>
      <ActionError error={action.error} />
      <RoutineGrid
        {...grid}
        onVacation={(vacation, originalStart) =>
          setEditor({ vacation, originalStart })
        }
        onEdit={(entry) =>
          setEditor({ entry, day: entry.day, firstPeriod: entry.firstPeriod })
        }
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

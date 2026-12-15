"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { publishSectionAction } from "@/lib/schedule/actions";
import type { SemesterData } from "@/lib/schedule/types";

import ActionError from "./action-error";
import CalendarEditorSheet from "./calendar-editor-sheet";
import NewSemesterSheet from "./new-semester-sheet";
import RoutineEditorSheet from "./routine-editor-sheet";
import SetupSheet from "./setup-sheet";
import { useScheduleAction } from "./use-schedule-action";

export default function ClassRoutineActions({
  data,
  seriesCode,
}: {
  data: SemesterData;
  seriesCode: string;
}) {
  const [setupOpen, setSetupOpen] = useState(false);
  const [routineOpen, setRoutineOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [newSemesterOpen, setNewSemesterOpen] = useState(false);
  const action = useScheduleAction();
  const routinePublished = Boolean(data.semester.routinePublishedAt);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => setSetupOpen(true)}
        >
          Semester setup
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => setRoutineOpen(true)}
        >
          Routine entries
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => setCalendarOpen(true)}
        >
          Calendar changes
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => setNewSemesterOpen(true)}
        >
          New semester
        </Button>
        <Button
          type="button"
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
          disabled={action.pending || routinePublished}
        >
          {routinePublished ? "Routine published" : "Publish routine"}
        </Button>
      </div>
      <ActionError error={action.error} />

      <SetupSheet
        open={setupOpen}
        onOpenChange={setSetupOpen}
        data={data}
        seriesCode={seriesCode}
      />
      <RoutineEditorSheet
        open={routineOpen}
        onOpenChange={setRoutineOpen}
        data={data}
        seriesCode={seriesCode}
      />
      <CalendarEditorSheet
        open={calendarOpen}
        onOpenChange={setCalendarOpen}
        data={data}
        seriesCode={seriesCode}
      />
      <NewSemesterSheet
        open={newSemesterOpen}
        onOpenChange={setNewSemesterOpen}
        seriesCode={seriesCode}
      />
    </div>
  );
}

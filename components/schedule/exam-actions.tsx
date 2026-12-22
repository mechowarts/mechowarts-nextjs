"use client";

import CalendarEntryLink from "./calendar-entry-link";

import { useState } from "react";
import HeaderActions from "@/components/dashboard/header-actions";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogHeader,
} from "@/components/ui/dialog";
import { formatScoreCents } from "@/lib/schedule/average";
import type {
  ExamViewData,
  SemesterData,
  PrivateMark,
  TestItemView,
} from "@/lib/schedule/types";
import LabFinalsBoard from "./lab-finals-board";
import WeeklyTemplate from "./weekly-template";
import ExamTableView from "./exam-table-view";
import TeacherAvatar from "./teacher-avatar";
import ResultEntry from "./result-entry";
import { testDetails } from "@/lib/schedule/exam";

type Kind = "test" | "final";
type Selection = { kind: Kind; id: string };
type Entry = {
  id: string;
  kind: Kind;
  code: string;
  title: string;
  description: string;
  details?: string | null;
  result: PrivateMark | null;
  cancelled?: boolean;
  teacher?: { name: string; photo?: string };
};
function markText(result: PrivateMark | null, kind: Kind) {
  if (!result) return null;
  if (result.state === "absent") return "Absent";
  return (
    formatScoreCents(result.scoreCents ?? 0) +
    (kind === "test" ? " / 20" : " marks")
  );
}
function testEntry(test: TestItemView, quiz: boolean): Entry {
  return {
    id: test.id,
    kind: "test",
    code: test.courseCode,
    title: test.courseTitle,
    teacher: { name: test.teacherName, photo: test.teacherPhoto },
    description: [
      (quiz ? "Quiz " : "CT") + test.slotNumber + " · " + test.teacherName,
      test.dateLabel ?? (test.plannedWeek ? "Week " + test.plannedWeek : null),
      test.state === "planned" && test.plannedDay,
      test.timeLabel,
      test.room,
    ]
      .filter(Boolean)
      .join(" · "),
    details: test.cancellationNotice || testDetails(test),
    result: test.result,
    cancelled: test.state === "cancelled",
  };
}

export default function ExamActions({
  routineData,
  view,
  editorData,
  finalMarks,
  isAdmin,
  active,
}: {
  routineData: SemesterData;
  view: ExamViewData;
  editorData: SemesterData | null;
  finalMarks: Record<string, PrivateMark | null>;
  isAdmin: boolean;
  active: boolean;
}) {
  const [selection, setSelection] = useState<Selection | null>(null);
  const [viewMode, setViewMode] = useState<
    "classes" | "test" | "quiz" | "lab-finals" | "final"
  >("classes");
  const close = () => setSelection(null);
  const scheduled = [...view.upcoming, ...view.past];
  const tests = view.markGroups.flatMap((group) =>
    [...group.tests, ...group.cancelledTests].map((test) =>
      testEntry(test, viewMode === "quiz"),
    ),
  );
  const finals: Entry[] = scheduled
    .filter((item) => item.kind === "final")
    .map((item) => ({
      id: item.id,
      kind: "final",
      code: item.courseCode,
      title: item.courseTitle,
      description: ["Semester exam", item.dateLabel, item.timeLabel, item.room]
        .filter(Boolean)
        .join(" · "),
      details: item.details,
      result: finalMarks[item.id] ?? null,
    }));
  const entries = [...tests, ...finals];
  const byId = new Map(entries.map((item) => [item.kind + item.id, item]));
  const selected = selection?.id
    ? byId.get(selection.kind + selection.id)
    : undefined;
  const calendarEntry =
    selected?.kind === "test"
      ? routineData?.classTests.find((test) => test.id === selected.id)
      : routineData?.finalExams.find((exam) => exam.id === selected?.id);
  const slides =
    calendarEntry && "teacherAssignmentId" in calendarEntry
      ? routineData.courses
          .find((course) => course.id === calendarEntry.courseId)
          ?.teachers.find((t) => t.id === calendarEntry.teacherAssignmentId)
          ?.slides?.filter((slide) =>
            calendarEntry.slideIds?.includes(slide.id),
          )
      : [];
  return (
    <>
      <HeaderActions primary>
        <Select
          value={viewMode}
          onValueChange={(value) => {
            close();
            setViewMode(value as typeof viewMode);
          }}
        >
          <SelectTrigger aria-label="Routine table" className="w-44 max-w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="classes">Timetable</SelectItem>
            <SelectItem value="test">Class tests</SelectItem>
            <SelectItem value="quiz">Lab quizzes</SelectItem>
            <SelectItem value="lab-finals">Lab Finals</SelectItem>
            <SelectItem value="final">Semester exams</SelectItem>
          </SelectContent>
        </Select>
      </HeaderActions>
      {viewMode === "classes" &&
      !routineData.semester.routinePublishedAt &&
      !editorData ? (
        <p className="text-muted-foreground p-4 text-sm">
          The class routine has not been published yet.
        </p>
      ) : viewMode === "classes" ? (
        <WeeklyTemplate
          data={editorData ?? routineData}
          editable={!!editorData}
        />
      ) : viewMode === "lab-finals" ? (
        <LabFinalsBoard
          key={routineData.semester.version}
          data={editorData ?? routineData}
          editable={!!editorData}
        />
      ) : (
        <ExamTableView
          key={viewMode}
          data={editorData ?? routineData}
          board={viewMode}
          onView={
            editorData ? undefined : (kind, id) => setSelection({ kind, id })
          }
        />
      )}
      {!editorData && selected && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open) close();
          }}
        >
          <DialogContent className="max-h-[90dvh] overflow-auto">
            <DialogHeader className="pr-8">
              <DialogTitle className="text-sm">
                {selected.code} · {selected.title}
              </DialogTitle>
              <DialogDescription className="flex items-center gap-2">
                {selected.teacher && <TeacherAvatar {...selected.teacher} />}
                {selected.description}
              </DialogDescription>
            </DialogHeader>
            {routineData && calendarEntry && (
              <CalendarEntryLink data={routineData} entry={calendarEntry} />
            )}
            {selected.details && (
              <p className="whitespace-pre-wrap">{selected.details}</p>
            )}
            {slides?.map((slide) => (
              <a
                key={slide.id}
                className="text-primary underline"
                href={slide.driveUrl}
                target="_blank"
                rel="noreferrer"
              >
                {slide.title}
              </a>
            ))}
            {!isAdmin && (
              <div className="bg-popover sticky bottom-0 flex flex-col gap-3 border-t py-3">
                <h3 className="font-semibold">
                  My marks{" "}
                  {selected.result &&
                    " · " + markText(selected.result, selected.kind)}
                </h3>
                {active && !selected.cancelled ? (
                  <ResultEntry
                    kind={selected.kind}
                    assessmentId={selected.id}
                    result={selected.result}
                    close={close}
                  />
                ) : (
                  <p>Marks are read only.</p>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}

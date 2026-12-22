"use client";

import { useState } from "react";
import {
  Plus,
  ClipboardList,
  GraduationCap,
  CalendarDays,
  Pencil,
  ChevronRight,
  Table2,
  LayoutList,
} from "lucide-react";
import { Button } from "@/components/ui/button";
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
  AssessmentItemView,
} from "@/lib/schedule/types";
import ClassTestEditorSheet from "./class-test-editor-sheet";
import WeeklyTemplate from "./weekly-template";
import ExamTableView from "./exam-table-view";
import FinalEditorSheet from "./final-editor-sheet";
import TeacherAvatar from "./teacher-avatar";
import Countdown from "./countdown";
import ResultEntry from "./result-entry";
import { testDetails } from "@/lib/schedule/exam";

type Kind = "test" | "final";
type Selection = { kind: Kind | "assessment"; id?: string };
type Entry = {
  id: string;
  kind: Kind;
  code: string;
  title: string;
  description: string;
  details?: string | null;
  result: PrivateMark | null;
  cancelled?: boolean;
  timing?: AssessmentItemView;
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
function testEntry(test: TestItemView, timing?: AssessmentItemView): Entry {
  const status =
    test.state === "cancelled"
      ? "Cancelled"
      : test.state === "planned"
        ? "Tentative"
        : "Class test";
  return {
    id: test.id,
    kind: "test",
    code: test.courseCode,
    title: test.courseTitle,
    teacher: { name: test.teacherName, photo: test.teacherPhoto },
    description: [
      status + " · " + test.teacherName + " · Slot " + test.slotNumber,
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
    timing,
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
  routineData?: SemesterData;
  view: ExamViewData;
  editorData: SemesterData | null;
  finalMarks: Record<string, PrivateMark | null>;
  isAdmin: boolean;
  active: boolean;
}) {
  const [selection, setSelection] = useState<Selection | null>(null);
  const [viewMode, setViewMode] = useState<
    "table" | "cards" | "classes" | "test" | "quiz" | "final"
  >(routineData ? "classes" : editorData ? "table" : "cards");
  const [folded, setFolded] = useState<
    Partial<Record<Selection["kind"], boolean>>
  >({});
  const close = () => setSelection(null);
  const scheduled = [...view.upcoming, ...view.past];
  const times = new Map(
    scheduled
      .filter((item) => item.kind === "test")
      .map((item) => [item.id, item]),
  );
  const tests = view.markGroups.flatMap((group) =>
    [...group.tests, ...group.cancelledTests].map((test) =>
      testEntry(test, times.get(test.id)),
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
      timing: item,
    }));
  const entries = [...tests, ...finals];
  const byId = new Map(entries.map((item) => [item.kind + item.id, item]));
  const upcoming = view.upcoming.flatMap(
    (item) => byId.get(item.kind + item.id) ?? [],
  );
  const selected = selection?.id
    ? byId.get(selection.kind + selection.id)
    : undefined;
  const sections = [
    {
      kind: "assessment",
      title: "Upcoming assessments",
      Icon: CalendarDays,
      items: upcoming,
      add: "Add assessment",
    },
    {
      kind: "test",
      title: "Class tests",
      Icon: ClipboardList,
      items: tests,
      add: "Add class test",
    },
    {
      kind: "final",
      title: "Semester exams",
      Icon: GraduationCap,
      items: finals,
      add: "Add semester exam",
    },
  ] as const;
  const RowIcon = editorData ? Pencil : ChevronRight;
  return (
    <>
      {routineData && (
        <HeaderActions>
          <Select
            value={viewMode}
            onValueChange={(value) => {
              close();
              setViewMode(value as typeof viewMode);
            }}
          >
            <SelectTrigger aria-label="Routine table" className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="classes">Timetable</SelectItem>
              <SelectItem value="test">Class tests</SelectItem>
              <SelectItem value="quiz">Lab quizzes</SelectItem>
              <SelectItem value="final">Semester exams</SelectItem>
              <SelectItem value="cards">Assessment cards</SelectItem>
            </SelectContent>
          </Select>
        </HeaderActions>
      )}
      {!routineData && editorData && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-muted-foreground text-xs sm:text-sm">
            {viewMode === "table"
              ? "Drag a chip between cells to reschedule, or click a chip to edit."
              : "Switch to Table to add or move assessments on a day-by-week board."}
          </p>
          <div
            role="group"
            aria-label="Exam schedule view"
            className="bg-muted inline-flex rounded-lg p-1"
          >
            <Button
              type="button"
              size="sm"
              variant={viewMode === "table" ? "default" : "ghost"}
              aria-pressed={viewMode === "table"}
              onClick={() => setViewMode("table")}
            >
              <Table2 aria-hidden="true" />
              Table
            </Button>
            <Button
              type="button"
              size="sm"
              variant={viewMode === "cards" ? "default" : "ghost"}
              aria-pressed={viewMode === "cards"}
              onClick={() => setViewMode("cards")}
            >
              <LayoutList aria-hidden="true" />
              Cards
            </Button>
          </div>
        </div>
      )}
      {routineData && viewMode !== "cards" && viewMode !== "table" ? (
        viewMode === "classes" &&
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
        ) : (
          <ExamTableView
            key={viewMode}
            data={editorData ?? routineData}
            board={viewMode}
            onView={
              editorData ? undefined : (kind, id) => setSelection({ kind, id })
            }
          />
        )
      ) : editorData && viewMode === "table" ? (
        <ExamTableView data={editorData} />
      ) : (
        <>
          {sections.map(({ kind, title, Icon, items, add }) => (
            <section
              key={kind}
              aria-label={title}
              className="flex flex-col gap-3"
            >
              <div className="flex items-center gap-2">
                <h2 className="min-w-0 flex-1">
                  <button
                    type="button"
                    aria-expanded={!folded[kind]}
                    aria-controls={"exam-section-" + kind}
                    onClick={() =>
                      setFolded((current) => ({
                        ...current,
                        [kind]: !current[kind],
                      }))
                    }
                    className="group hover:text-primary flex min-h-10 w-full items-center gap-2 rounded-md text-left text-base font-semibold sm:text-lg"
                  >
                    <Icon
                      className="text-primary size-4 shrink-0"
                      aria-hidden="true"
                    />
                    {title}
                    <span className="bg-secondary text-secondary-foreground rounded-md px-1.5 py-0.5 text-xs tabular-nums">
                      {items.length}
                    </span>
                    <ChevronRight
                      aria-hidden="true"
                      className="text-muted-foreground size-4 shrink-0 group-aria-expanded:rotate-90 motion-safe:transition-transform"
                    />
                  </button>
                </h2>
                {editorData && (
                  <Button
                    className="ml-auto"
                    size="sm"
                    aria-label={add}
                    onClick={() => {
                      setFolded((current) => ({ ...current, [kind]: false }));
                      setSelection({ kind });
                    }}
                  >
                    <Plus aria-hidden="true" />
                    Add
                  </Button>
                )}
              </div>
              <div
                id={"exam-section-" + kind}
                hidden={!!folded[kind]}
                className="space-y-3 empty:hidden"
              >
                {items.length ? (
                  <ul className="grid gap-2">
                    {items.map((item) => (
                      <li key={item.kind + item.id}>
                        <button
                          type="button"
                          onClick={() =>
                            setSelection({ kind: item.kind, id: item.id })
                          }
                          className="bg-card hover:border-primary/60 flex w-full items-center gap-3 rounded-xl border p-3 text-left text-sm shadow-sm transition-colors sm:p-4"
                        >
                          {item.teacher && <TeacherAvatar {...item.teacher} />}
                          <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2">
                            <span className="flex min-w-0 flex-col gap-1 wrap-anywhere">
                              <span className="font-semibold">
                                {item.code} · {item.title}
                              </span>
                              <span className="text-muted-foreground text-xs">
                                {item.description}
                              </span>
                              {item.details && (
                                <span className="line-clamp-2">
                                  {item.details}
                                </span>
                              )}
                            </span>
                            {kind === "assessment" && item.timing ? (
                              <Countdown
                                startMs={item.timing.startMs}
                                endMs={item.timing.endMs}
                                serverNowMs={view.serverNowMs}
                              />
                            ) : !isAdmin && item.result ? (
                              <span className="text-primary font-semibold">
                                {markText(item.result, item.kind)}
                              </span>
                            ) : null}
                          </span>
                          <RowIcon
                            className="text-muted-foreground size-4 shrink-0"
                            aria-hidden="true"
                          />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  !editorData && (
                    <p className="text-muted-foreground text-sm">
                      No {title.toLowerCase()}.
                    </p>
                  )
                )}
                {kind === "test" &&
                  !isAdmin &&
                  view.markGroups.map(
                    (group) =>
                      group.average.displayAverage && (
                        <p key={group.courseId} className="text-sm">
                          {group.courseCode} ·{" "}
                          {group.average.status === "provisional"
                            ? "Provisional average"
                            : "Average"}{" "}
                          {group.average.displayAverage} / 20 (
                          {group.average.counted} counted)
                        </p>
                      ),
                  )}
              </div>
            </section>
          ))}
          {editorData && selection?.kind === "assessment" && (
            <Dialog
              open
              onOpenChange={(open) => {
                if (!open) close();
              }}
            >
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add assessment</DialogTitle>
                  <DialogDescription>
                    Choose the type of assessment.
                  </DialogDescription>
                </DialogHeader>
                <Button onClick={() => setSelection({ kind: "test" })}>
                  Class test
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setSelection({ kind: "final" })}
                >
                  Semester exam
                </Button>
              </DialogContent>
            </Dialog>
          )}
          {editorData && selection?.kind === "test" && (
            <ClassTestEditorSheet
              data={editorData}
              editing={editorData.classTests.find((t) => t.id === selection.id)}
              close={close}
            />
          )}
          {editorData && selection?.kind === "final" && (
            <FinalEditorSheet
              data={editorData}
              editing={editorData.finalExams.find((t) => t.id === selection.id)}
              close={close}
            />
          )}
        </>
      )}
      {!editorData && selected && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open) close();
          }}
        >
          <DialogContent>
            <DialogHeader className="pr-8">
              <DialogTitle>
                {selected.code} · {selected.title}
              </DialogTitle>
              <DialogDescription className="flex items-center gap-2">
                {selected.teacher && <TeacherAvatar {...selected.teacher} />}
                {selected.description}
              </DialogDescription>
            </DialogHeader>
            {selected.details && (
              <p className="whitespace-pre-wrap">{selected.details}</p>
            )}
            {!isAdmin && (
              <div className="flex flex-col gap-3">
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

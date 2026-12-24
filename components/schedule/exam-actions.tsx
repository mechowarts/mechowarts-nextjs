"use client";

import CalendarEntryLink from "./calendar-entry-link";

import { useState, useRef, useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";
import { ChevronRight, List, Table2 } from "lucide-react";
import { cn } from "@/lib/utils";
import HeaderActions from "@/components/dashboard/header-actions";
import {
  Select,
  SelectGroup,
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
import { formatScoreCents, type AverageSummary } from "@/lib/schedule/average";
import { startsIn } from "@/lib/schedule/dates";
import { useNow } from "@/lib/use-now";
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

const boards = [
  ["classes", "Timetable"],
  ["test", "Class tests"],
  ["lab-finals", "Lab finals"],
  ["final", "Semester exams"],
] as const;
const compactQuery = "(max-width: 74.99rem)";
function subscribeLayout(notify: () => void) {
  const media = window.matchMedia?.(compactQuery);
  media?.addEventListener("change", notify);
  return () => media?.removeEventListener("change", notify);
}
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
function testEntry(test: TestItemView): Entry {
  return {
    id: test.id,
    kind: "test",
    code: test.courseCode,
    title: test.courseTitle,
    teacher: { name: test.teacherName, photo: test.teacherPhoto },
    description: [
      "CT" + test.slotNumber + " · " + test.teacherName,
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
  initialBoard,
  routineData,
  view,
  editorData,
  finalMarks,
  isAdmin,
  active,
}: {
  initialBoard?: string;
  routineData: SemesterData;
  view: ExamViewData;
  editorData: SemesterData | null;
  finalMarks: Record<string, PrivateMark | null>;
  isAdmin: boolean;
  active: boolean;
}) {
  const [selection, setSelection] = useState<Selection | null>(null);
  const [viewMode, setViewMode] = useState(
    boards.find(([key]) => key === initialBoard)?.[0] ?? "classes",
  );
  const compact = useSyncExternalStore(
    subscribeLayout,
    () => window.matchMedia?.(compactQuery).matches ?? false,
    () => false,
  );
  const [useList, setUseList] = useState<boolean | null>(null);
  const list = !editorData && (useList ?? (viewMode !== "classes" || compact));
  const trigger = useRef<HTMLElement | null>(null);
  function open(kind: Kind, id: string) {
    trigger.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setSelection({ kind, id });
  }
  function changeBoard(board: string) {
    const url = new URL(window.location.href);
    url.searchParams.set("board", board);
    window.history.replaceState(null, "", url);
    setViewMode(boards.find(([key]) => key === board)?.[0] ?? "classes");
    setUseList(null);
    setSelection(null);
  }
  const close = () => setSelection(null);
  const scheduled = [...view.upcoming, ...view.past];
  const tests = view.markGroups.flatMap((group) =>
    [...group.tests, ...group.cancelledTests].map((test) => testEntry(test)),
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
        <div className="min-w-0 xl:hidden">
          <Select value={viewMode} onValueChange={changeBoard}>
            <SelectTrigger
              aria-label="Routine table"
              className="w-44 max-w-full"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {boards.map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        <nav
          className="hidden items-center gap-1 xl:flex"
          aria-label="Routine views"
        >
          {boards.map(([key, label]) => (
            <Button
              key={key}
              variant={key === viewMode ? "secondary" : "ghost"}
              size="sm"
              aria-current={key === viewMode ? "page" : undefined}
              onClick={() => {
                if (key !== viewMode) changeBoard(key);
              }}
            >
              {label}
            </Button>
          ))}
        </nav>
      </HeaderActions>
      {!editorData && viewMode !== "lab-finals" && (
        <div className="bg-card flex shrink-0 items-center justify-between gap-2 border-b px-3 py-1.5 sm:px-5">
          <p className="text-muted-foreground text-xs">
            {routineData.semester.seriesCode} Series · Semester{" "}
            {routineData.semester.level}
          </p>
          <Button variant="ghost" size="sm" onClick={() => setUseList(!list)}>
            {list ? (
              <>
                <Table2 data-icon="inline-start" />
                Show grid
              </>
            ) : (
              <>
                <List data-icon="inline-start" />
                Show list
              </>
            )}
          </Button>
        </div>
      )}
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
          list={list}
        />
      ) : viewMode === "lab-finals" ? (
        <LabFinalsBoard
          key={routineData.semester.version}
          data={editorData ?? routineData}
          editable={!!editorData}
        />
      ) : list ? (
        <AssessmentList
          board={viewMode}
          view={view}
          entries={byId}
          open={open}
          showMarks={!isAdmin}
          active={active}
        />
      ) : (
        <ExamTableView
          key={viewMode}
          data={editorData ?? routineData}
          board={viewMode as "test" | "final"}
          onView={editorData ? undefined : open}
        />
      )}
      {!editorData && selected && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open) close();
          }}
        >
          <DialogContent
            className="max-h-[90dvh] overflow-auto"
            onCloseAutoFocus={(event) => {
              if (trigger.current?.isConnected) {
                event.preventDefault();
                trigger.current.focus();
              }
            }}
          >
            <DialogHeader className="pr-8">
              <DialogTitle className="text-base">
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

function averageNote({ status, counted, ...average }: AverageSummary) {
  if (status === "final")
    return "Final · " + (counted === 3 ? "best 3" : counted + " counted");
  if (status === "provisional")
    return "Provisional · best 3 of " + average.recordedCount;
  return (
    average.recordedCount +
    " of " +
    Math.min(average.activeCount, average.neededForProvisional) +
    " marks added"
  );
}

function Averages({ groups }: { groups: ExamViewData["markGroups"] }) {
  const marked = groups.filter((group) => group.average.recordedCount > 0);
  if (!marked.length) return null;
  return (
    <section>
      <h2 className="mb-2 text-base font-semibold">My averages</h2>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {marked.map(({ courseId, courseCode, courseTitle, average }) => (
          <li
            key={courseId}
            title={courseTitle}
            className="bg-card flex flex-col gap-1 rounded-xl border px-4 py-3 text-xs"
          >
            <span className="font-semibold">{courseCode}</span>
            {average.displayAverage && (
              <span className="text-muted-foreground tabular-nums">
                <strong className="text-foreground text-base font-semibold">
                  {average.displayAverage}
                </strong>{" "}
                / 20
              </span>
            )}
            <span className="text-muted-foreground">
              {averageNote(average)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function AssessmentList({
  board,
  view,
  entries,
  open,
  showMarks,
  active,
}: {
  board: Kind;
  view: ExamViewData;
  entries: Map<string, Entry>;
  open: (kind: Kind, id: string) => void;
  showMarks: boolean;
  active: boolean;
}) {
  const now = useNow(view.serverNowMs);
  const times = new Map(view.upcoming.map((item) => [item.id, item]));
  const groups = [
    {
      title: "Upcoming",
      items: view.upcoming.filter((item) => item.kind === board),
    },
    ...(board === "test"
      ? [
          {
            title: "Tentative",
            items: view.tentativeGroups.flatMap((group) => group.tests),
          },
        ]
      : []),
    { title: "Past", items: view.past.filter((item) => item.kind === board) },
    ...(board === "test"
      ? [{ title: "Cancelled", items: view.cancelledTests }]
      : []),
  ].filter((group) => group.items.length);
  return (
    <div className="p-gutter min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-4xl flex-col gap-6">
        {!groups.length && (
          <p role="status" className="text-muted-foreground py-8 text-center">
            No {board === "test" ? "class tests" : "semester exams"} to show for
            this semester.
          </p>
        )}
        {board === "test" && showMarks && <Averages groups={view.markGroups} />}
        {groups.map(({ title, items }) => (
          <section key={title}>
            <h2 className="mb-2 text-base font-semibold">
              {title}{" "}
              <span className="text-muted-foreground ml-1 text-sm font-normal">
                {items.length}
              </span>
            </h2>
            <ul className="bg-card divide-y rounded-xl border">
              {items.map(({ id }) => {
                const entry = entries.get(board + id);
                if (!entry) return null;
                const score = showMarks && markText(entry.result, entry.kind);
                const time = times.get(id);
                const hint = time
                  ? startsIn(now, time)
                  : title === "Past" && showMarks && active && !score
                    ? "Add marks"
                    : "";
                return (
                  <li key={id}>
                    <button
                      onClick={() => open(board, id)}
                      className="hover:bg-secondary/60 focus-visible:ring-primary flex min-h-16 w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm focus-visible:ring-2"
                    >
                      <span className="flex min-w-0 flex-1 flex-col gap-1">
                        <span
                          className={cn(
                            "font-semibold",
                            entry.cancelled && "line-through",
                          )}
                        >
                          {entry.code} · {entry.title}
                        </span>
                        <span className="text-muted-foreground text-xs leading-relaxed tabular-nums">
                          {entry.description}
                        </span>
                        {score && (
                          <span className="text-primary text-xs font-medium">
                            My marks · {score}
                          </span>
                        )}
                      </span>
                      {hint && (
                        <span className="text-muted-foreground shrink-0 text-xs font-medium">
                          {hint}
                        </span>
                      )}
                      <ChevronRight
                        aria-hidden
                        className="text-muted-foreground size-4 shrink-0"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

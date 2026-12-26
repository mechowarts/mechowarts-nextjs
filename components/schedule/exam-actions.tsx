"use client";

import CalendarEntryLink from "./calendar-entry-link";

import { useSearchParams } from "next/navigation";
import { useState, useRef, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { ChevronRight, List, Table2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ToolbarActions } from "@/components/shared/toolbar";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogHeader,
} from "@/components/ui/dialog";
import { formatScoreCents, type AverageSummary } from "@/lib/schedule/average";
import { marksIssue, testDate } from "@/lib/schedule/class-tests";
import { startsIn, todayInDhaka } from "@/lib/schedule/dates";
import { useNow } from "@/lib/use-now";
import type {
  ExamViewData,
  SemesterData,
  PrivateMark,
  TestItemView,
} from "@/lib/schedule/types";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import ClassTestEditorSheet from "./class-test-editor-sheet";
import EmptyBoard from "./empty-board";
import FinalEditorSheet from "./final-editor-sheet";
import LabFinalsBoard from "./lab-finals-board";
import WeeklyTemplate from "./weekly-template";
import ExamTableView from "./exam-table-view";
import TeacherNames from "./teacher-names";
import ResultEntry from "./result-entry";
import { testDetails } from "@/lib/schedule/exam";
import type { ShownTeacher } from "@/lib/schedule/teachers";

const boards = ["classes", "test", "lab-finals", "final"] as const;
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
  teachers: ShownTeacher[];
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
  const cancelled = test.state === "cancelled";
  return {
    id: test.id,
    kind: "test",
    code: test.courseCode,
    title: test.courseTitle,
    teachers: [{ teacherName: test.teacherName, photo: test.teacherPhoto }],
    description: [
      test.courseCode,
      cancelled ? "Cancelled" : "CT " + test.slotNumber,
      test.dateLabel ?? (test.plannedWeek ? "Week " + test.plannedWeek : null),
      test.state === "planned" && test.plannedDay,
      test.timeLabel,
      test.room,
    ]
      .filter(Boolean)
      .join(" · "),
    details:
      [
        test.cancellationNotice && "Reason: " + test.cancellationNotice,
        testDetails(test),
      ]
        .filter(Boolean)
        .join("\n\n") || null,
    result: test.result,
    cancelled,
  };
}

type Props = {
  routineData: SemesterData;
  view: ExamViewData;
  editorData: SemesterData | null;
  finalMarks: Record<string, PrivateMark | null>;
  /** The series they are in, so the marks and averages are their own. */
  personal: boolean;
  /** They see everything, also what is not published. */
  seesAll?: boolean;
  active: boolean;
};

/** The tab in the top bar picks the board, so it switches without a request. */
export default function ExamActions(props: Props) {
  const query = useSearchParams();
  const board = query?.get("board");
  const viewMode = boards.find((key) => key === board) ?? boards[0];
  // "list=past" opens the list at the finished ones.
  const atPast = query?.get("list") === "past";
  return (
    <Board
      key={viewMode + atPast}
      {...props}
      viewMode={viewMode}
      atPast={atPast}
      linked={query?.get("open") ?? null}
    />
  );
}

function Board({
  viewMode,
  routineData,
  view,
  editorData,
  finalMarks,
  personal,
  seesAll = false,
  active,
  atPast,
  linked,
}: Props & {
  viewMode: (typeof boards)[number];
  atPast: boolean;
  /** The test or exam that the address opens. */
  linked: string | null;
}) {
  const [selection, setSelection] = useState<Selection | null>(null);
  const [editing, setEditing] = useState<Selection | null>(null);
  const [list, setList] = useState(atPast);
  const trigger = useRef<HTMLElement | null>(null);
  function open(kind: Kind, id: string) {
    trigger.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setSelection({ kind, id });
  }
  function close() {
    setSelection(null);
    if (!linked) return;
    // The same link, from the bell for example, opens it again.
    const url = new URL(window.location.href);
    url.searchParams.delete("open");
    window.history.replaceState(null, "", url);
  }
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
      description: [item.courseCode, item.dateLabel, item.timeLabel, item.room]
        .filter(Boolean)
        .join(" · "),
      teachers:
        routineData.courses.find((course) => course.id === item.courseId)
          ?.teachers ?? [],
      details: item.details,
      result: finalMarks[item.id] ?? null,
    }));
  const entries = [...tests, ...finals];
  const byId = new Map(entries.map((item) => [item.kind + item.id, item]));
  const selected = selection?.id
    ? byId.get(selection.kind + selection.id)
    : byId.get(viewMode + linked);
  // The same short note beside a test in the list and in its grid square.
  const now = useNow(view.serverNowMs);
  const today = todayInDhaka(new Date(now));
  const times = new Map(view.upcoming.map((item) => [item.id, item]));
  const pastIds = new Set(view.past.map((item) => item.id));
  function note(kind: Kind, id: string) {
    const entry = byId.get(kind + id);
    const time = times.get(id);
    if (time) return startsIn(now, time);
    if (!personal || !entry) return "";
    if (entry.result) return "My marks · " + markText(entry.result, kind);
    return pastIds.has(id) && active ? "Add marks" : "";
  }
  const averages =
    viewMode === "test" &&
    personal &&
    view.markGroups.some((group) => group.average.recordedCount > 0);
  const test =
    selected?.kind === "test"
      ? routineData.classTests.find((item) => item.id === selected.id)
      : undefined;
  const exam =
    selected?.kind === "final"
      ? routineData.finalExams.find((item) => item.id === selected.id)
      : undefined;
  const calendarEntry = test ?? exam;
  const tooEarly = marksIssue(
    test ? testDate(routineData, test) : (exam?.examDate ?? null),
    today,
  );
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
      {viewMode !== "lab-finals" && (
        <ToolbarActions>
          {averages && !list && (
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" data-guide="averages">
                  My averages
                </Button>
              </PopoverTrigger>
              <PopoverContent
                align="end"
                className="max-h-[min(88dvh,var(--radix-popover-content-available-height))] w-[min(32rem,calc(100vw-1.5rem))] overflow-y-auto"
              >
                <Averages groups={view.markGroups} />
              </PopoverContent>
            </Popover>
          )}
          <Button
            variant="outline"
            data-guide="view"
            onClick={() => setList(!list)}
          >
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
        </ToolbarActions>
      )}
      {viewMode === "classes" &&
      !editorData &&
      (seesAll
        ? !routineData.weeklyMeetings.length
        : !routineData.semester.routinePublishedAt) ? (
        <EmptyBoard
          board="classes"
          semester={routineData.semester}
          seesAll={seesAll}
        />
      ) : viewMode === "classes" ? (
        <WeeklyTemplate
          data={editorData ?? routineData}
          editable={!!editorData}
          list={list}
        />
      ) : viewMode === "lab-finals" ? (
        <LabFinalsBoard
          data={editorData ?? routineData}
          editable={!!editorData}
        />
      ) : list ? (
        <AssessmentList
          board={viewMode}
          empty={
            <EmptyBoard
              board={viewMode}
              semester={routineData.semester}
              seesAll={seesAll}
              canEdit={!!editorData}
            />
          }
          view={view}
          entries={byId}
          open={open}
          note={note}
          showAverages={averages}
          atPast={atPast}
        />
      ) : (
        <ExamTableView
          key={viewMode}
          data={editorData ?? routineData}
          board={viewMode as "test" | "final"}
          seesAll={seesAll}
          today={today}
          onView={editorData ? undefined : open}
          onMarks={personal && active ? open : undefined}
          note={note}
        />
      )}
      {editorData && editing?.kind === "test" && (
        <ClassTestEditorSheet
          data={editorData}
          editing={editorData.classTests.find(({ id }) => id === editing.id)}
          close={() => setEditing(null)}
        />
      )}
      {editorData && editing?.kind === "final" && (
        <FinalEditorSheet
          data={editorData}
          editing={editorData.finalExams.find(({ id }) => id === editing.id)}
          close={() => setEditing(null)}
        />
      )}
      {selected && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open) close();
          }}
        >
          <DialogContent
            className="overflow-auto"
            onCloseAutoFocus={(event) => {
              if (trigger.current?.isConnected) {
                event.preventDefault();
                trigger.current.focus();
              }
            }}
          >
            <DialogHeader className="pr-8">
              <DialogTitle>{selected.title}</DialogTitle>
              <DialogDescription>{selected.description}</DialogDescription>
              <TeacherNames teachers={selected.teachers} empty="" />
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
            {editorData && (
              <Button
                variant="outline"
                className="self-start"
                onClick={() => {
                  close();
                  setEditing({ kind: selected.kind, id: selected.id });
                }}
              >
                {selected.kind === "test"
                  ? "Edit class test"
                  : "Edit semester exam"}
              </Button>
            )}
            {personal && (selected.result || !selected.cancelled) && (
              <div className="bg-popover sticky -bottom-6 -mb-6 flex flex-col gap-3 border-t pt-3 pb-6">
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
                    tooEarly={tooEarly}
                    close={close}
                  />
                ) : (
                  <p className="text-muted-foreground">Marks are read only.</p>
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
      <h2 className="text-section mb-2">My averages</h2>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-x-6 gap-y-4">
        {marked.map(({ courseId, courseCode, courseTitle, average }) => (
          <li
            key={courseId}
            title={courseTitle}
            className="border-line flex flex-col gap-1 border-t pt-3 text-sm"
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

function reveal(node: HTMLElement | null) {
  node?.scrollIntoView?.({ block: "start" });
}

function AssessmentList({
  board,
  empty,
  view,
  entries,
  open,
  note,
  showAverages,
  atPast,
}: {
  board: Kind;
  empty: ReactNode;
  view: ExamViewData;
  entries: Map<string, Entry>;
  open: (kind: Kind, id: string) => void;
  note: (kind: Kind, id: string) => string;
  showAverages: boolean;
  atPast: boolean;
}) {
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
  if (!groups.length) return empty;
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4.5 py-6 lg:px-7.5">
      <div className="mx-auto flex max-w-[70rem] flex-col gap-8">
        {showAverages && <Averages groups={view.markGroups} />}
        {groups.map(({ title, items }) => (
          <section
            key={title}
            ref={atPast && title === "Past" ? reveal : undefined}
          >
            <h2 className="text-section mb-2">
              {title}{" "}
              <span className="text-muted-foreground ml-1 text-sm font-normal">
                {items.length}
              </span>
            </h2>
            <ul className="border-line divide-line divide-y border-y">
              {items.map(({ id }) => {
                const entry = entries.get(board + id);
                if (!entry) return null;
                const hint = note(board, id);
                return (
                  <li key={id}>
                    <button
                      onClick={() => open(board, id)}
                      className="group flex min-h-16 w-full items-center gap-3 py-3 text-left text-base"
                    >
                      <span className="flex min-w-0 flex-1 flex-col gap-1">
                        <span
                          className={cn(
                            "font-semibold group-hover:underline",
                            entry.cancelled && "line-through",
                          )}
                        >
                          {entry.title}
                        </span>
                        <span className="text-muted-foreground text-sm leading-relaxed tabular-nums">
                          {entry.description}
                        </span>
                        <TeacherNames
                          teachers={entry.teachers}
                          empty=""
                          className="text-muted-foreground text-sm"
                        />
                      </span>
                      {hint && (
                        <span className="text-muted-foreground shrink-0 text-sm font-medium">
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

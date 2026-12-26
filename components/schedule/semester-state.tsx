"use client";

import ConfirmAction from "@/components/shared/confirm-action";
import { Button } from "@/components/ui/button";
import {
  activateSemesterAction,
  deleteSemesterAction,
  endSemesterAction,
} from "@/lib/schedule/actions";
import { counted, listed } from "@/lib/schedule/names";
import { semesterGaps, semesterProgress } from "@/lib/schedule/semester-rules";
import type { SemesterData } from "@/lib/schedule/types";
import type { useScheduleAction } from "./use-schedule-action";

/** Everything that a draft takes with it. */
function contents(data: SemesterData) {
  const count = (items: unknown[], one: string, many?: string) =>
    items.length ? [counted(items.length, one, many)] : [];
  return listed([
    ...count(data.courses, "course"),
    ...count(data.weeklyMeetings, "weekly class", "weekly classes"),
    ...count(data.classTests, "class test"),
    ...count(data.finalExams, "semester exam"),
    "everything on its course pages",
  ]);
}

/** Starts, ends, brings back or deletes a semester. */
export default function SemesterState({
  data,
  current,
  today,
  action,
}: {
  data: SemesterData;
  /** The semester the series is in, when that is another one. */
  current: SemesterData | null;
  today: string;
  action: ReturnType<typeof useScheduleAction>;
}) {
  const { semester } = data;
  const { level } = semester;
  const run = (change: typeof activateSemesterAction) =>
    void action.run(() =>
      change({
        semesterId: semester.id,
        seriesCode: semester.seriesCode,
        expectedVersion: semester.version,
      }),
    );
  if (semester.state === "active")
    return (
      <ConfirmAction
        title={`End semester ${level}?`}
        description={`${semesterProgress(data, today)} It moves to the archive. Students can add their results for it, but no more attendance or class test marks. They have no current semester until you activate the next one.`}
        confirm="End semester"
        onConfirm={() => run(endSemesterAction)}
      >
        <Button type="button" variant="outline" disabled={action.pending}>
          End this semester
        </Button>
      </ConfirmAction>
    );

  const old = current?.semester;
  if (semester.state === "archived")
    return (
      <ConfirmAction
        title={`Make ${level} the current semester again?`}
        description={[
          old &&
            `Semester ${old.level} ` +
              (old.routinePublishedAt
                ? "moves to the archive."
                : "becomes a draft again, because its timetable was never published."),
          current && semesterProgress(current, today),
          `Students see semester ${level} from now on, and can add attendance and marks to it again.`,
        ]
          .filter(Boolean)
          .join(" ")}
        confirm="Make it current"
        tone="default"
        onConfirm={() => run(activateSemesterAction)}
      >
        <Button type="button" variant="outline" disabled={action.pending}>
          Make it the current semester again
        </Button>
      </ConfirmAction>
    );

  const gaps = semesterGaps(data);
  return (
    <>
      <ConfirmAction
        title={`Make ${level} the current semester?`}
        description={[
          old && `Semester ${old.level} moves to the archive.`,
          current && semesterProgress(current, today),
          `Students see semester ${level} from now on.`,
          semesterProgress(data, today),
          ...gaps,
          old && `To undo this, open ${old.level} and make it current again.`,
        ]
          .filter(Boolean)
          .join(" ")}
        confirm="Activate"
        tone="default"
        onConfirm={() => run(activateSemesterAction)}
      >
        <Button
          type="button"
          // The next step stands out, and this is the last one.
          variant={gaps.length ? "outline" : "default"}
          disabled={action.pending}
        >
          Activate semester
        </Button>
      </ConfirmAction>
      <ConfirmAction
        title={`Delete the draft of ${level}?`}
        description={`This deletes ${contents(data)}. Students don’t see it, and it can’t be undone.`}
        confirm="Delete draft"
        onConfirm={() => run(deleteSemesterAction)}
      >
        <Button
          type="button"
          variant="ghost"
          className="text-destructive"
          disabled={action.pending}
        >
          Delete draft
        </Button>
      </ConfirmAction>
    </>
  );
}

"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";

import type { SemesterOption } from "@/lib/schedule/types";

const link = "underline underline-offset-2";

/** What students see of a board, for the people who fill it. */
function whoSees(board: string, semester: SemesterOption) {
  const { routinePublishedAt: classes, testsPublishedAt: tests } = semester;
  if (board === "final")
    return ["", "Students see each exam as soon as you save it."];
  if (board === "lab-finals")
    return classes
      ? ["", "Students see the lab finals as soon as you save them."]
      : [
          "Not published.",
          "Students see the lab finals when the timetable is published.",
        ];
  const published = board === "test" ? tests : classes;
  return published
    ? ["Published.", "Students see every change at once."]
    : ["Not published.", "Students don’t see this until you publish it."];
}

/** One line above the calendar and the boards: which semester, and who sees it. */
export default function SemesterNote({
  semester,
  empty = false,
  canEdit,
  hasCurrent,
  board: only,
}: {
  semester: SemesterOption;
  /** Its timetable has no class yet. */
  empty?: boolean;
  canEdit: boolean;
  /** Whether the series has a semester that is not over. */
  hasCurrent: boolean;
  /** The tab in the address tells it, unless the page has only one. */
  board?: "calendar";
}) {
  const asked = useSearchParams()?.get("board");
  const board = only ?? asked ?? "classes";
  const { state, seriesCode: series } = semester;
  const exams = "/dashboard/schedule/exam-schedule";
  const line = (title: string, text: ReactNode) => (
    <p className="border-line bg-selected border-b px-4.5 py-2.5 text-sm lg:px-7.5">
      {title && <span className="font-semibold">{title}</span>}{" "}
      <span className="text-muted-foreground">{text}</span>
    </p>
  );

  if (state === "archived")
    return line(
      "Archived semester.",
      <>
        It is over, so everything here is read only.{" "}
        {hasCurrent && (
          <Link
            className={link}
            href={{
              pathname: only ? "/dashboard/schedule/class-routine" : exams,
              query: { series, ...(!only && { board }) },
            }}
          >
            Open the current semester
          </Link>
        )}
      </>,
    );
  if (canEdit && only && empty)
    return line(
      "No classes yet.",
      <>
        Fill the{" "}
        <Link
          className={link}
          href={{
            pathname: exams,
            query: { series, semester: semester.id, board: "classes" },
          }}
        >
          timetable
        </Link>{" "}
        first, then they show up here every week.
      </>,
    );
  if (canEdit && board === "classes" && empty)
    return line(
      "No classes yet.",
      "Press an empty square of the grid to add the first one.",
    );
  if (state === "draft")
    return line(
      "Draft.",
      canEdit ? (
        <>
          Students see nothing of it until you activate the semester on{" "}
          <Link
            className={link}
            href={{
              pathname: "/dashboard/admin/semesters",
              query: { series, semester: semester.id },
            }}
          >
            Semesters
          </Link>
          .
        </>
      ) : (
        <>
          Students don’t see it. To change it, turn on editing in{" "}
          <Link className={link} href="/dashboard/profile">
            your profile
          </Link>
          .
        </>
      ),
    );
  if (!canEdit) return null;
  // The calendar needs its height, and this is how it should be.
  if (only && semester.routinePublishedAt) return null;
  const [title, text] = whoSees(board, semester);
  return line(title, text);
}

import Link from "next/link";
import EmptyNote from "@/components/shared/empty-note";
import { Button } from "@/components/ui/button";
import type { SemesterOption } from "@/lib/schedule/types";

const empty = {
  classes: "The timetable has no classes yet",
  test: "No class test is planned yet",
  final: "No semester exam has a date yet",
};

/** What to say when a board has nothing on it. */
export default function EmptyBoard({
  board,
  semester,
  seesAll = false,
  canEdit = false,
}: {
  board: "classes" | "test" | "final";
  semester: SemesterOption;
  /** They see what is not published too, so there really is nothing. */
  seesAll?: boolean;
  canEdit?: boolean;
}) {
  const [title, text] =
    semester.state === "archived"
      ? ["Nothing was added here", "This semester is over."]
      : canEdit
        ? [empty[board], "Show the grid and press an empty square to add one."]
        : seesAll
          ? [
              empty[board],
              "Editing is off. To add something, turn it on in your profile.",
            ]
          : board === "classes"
            ? [
                "The timetable is not published yet",
                "Your classes show up here when your class representative publishes it.",
              ]
            : board === "final"
              ? [
                  empty.final,
                  "The dates show up here when your class representative adds them.",
                ]
              : semester.testsPublishedAt
                ? [
                    empty.test,
                    "New tests show up here when your class representative plans them.",
                  ]
                : [
                    "The class tests are not published yet",
                    "They show up here when your class representative publishes them.",
                  ];
  return (
    <div className="px-4.5 lg:px-7.5">
      <EmptyNote
        title={title}
        action={
          seesAll &&
          !canEdit &&
          semester.state !== "archived" && (
            <Button asChild>
              <Link href="/dashboard/profile">Open your profile</Link>
            </Button>
          )
        }
      >
        {text}
      </EmptyNote>
    </div>
  );
}

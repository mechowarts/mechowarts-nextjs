import EmptyNote from "@/components/shared/empty-note";
import type { SemesterOption } from "@/lib/schedule/types";

/** What to tell a student when a board has nothing on it. */
export default function EmptyBoard({
  board,
  semester,
}: {
  board: "classes" | "test" | "final";
  semester: SemesterOption;
}) {
  const [title, text] =
    semester.state === "archived"
      ? ["Nothing was added here", "This semester is over."]
      : board === "classes"
        ? [
            "The timetable is not published yet",
            "Your classes show up here when your class representative publishes it.",
          ]
        : board === "final"
          ? [
              "No semester exam has a date yet",
              "The dates show up here when your class representative adds them.",
            ]
          : semester.testsPublishedAt
            ? [
                "No class test is planned yet",
                "New tests show up here when your class representative plans them.",
              ]
            : [
                "The class tests are not published yet",
                "They show up here when your class representative publishes them.",
              ];
  return (
    <div className="px-4.5 lg:px-7.5">
      <EmptyNote title={title}>{text}</EmptyNote>
    </div>
  );
}

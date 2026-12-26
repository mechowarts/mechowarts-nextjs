import Link from "next/link";
import EmptyNote from "@/components/shared/empty-note";
import { Button } from "@/components/ui/button";

/** The same words wherever a series has no semester to show. */
export default function NoSemester({
  series,
  canEdit,
  isAdmin,
}: {
  /** Empty when there is no series either. */
  series: string;
  canEdit: boolean;
  isAdmin: boolean;
}) {
  const [title, text, href, label] = !series
    ? [
        "Your series is not set up yet",
        isAdmin
          ? "Add a series first, then its first semester."
          : "Ask an administrator to add your series.",
        isAdmin && "/dashboard/admin/roll-access",
        "Add a series",
      ]
    : [
        "No semester yet",
        canEdit
          ? "Start with a new semester. It brings its courses, and you add teachers and classes."
          : isAdmin
            ? "To add one, turn on editing in your profile."
            : "Your classes and exams show up here when your class representative starts the semester.",
        canEdit
          ? "/dashboard/admin/semesters?series=" + series
          : isAdmin && "/dashboard/profile",
        canEdit ? "New semester" : "Open your profile",
      ];
  return (
    <div className="px-4.5 lg:px-7.5">
      <EmptyNote
        title={title}
        action={
          href && (
            <Button asChild>
              <Link href={href}>{label}</Link>
            </Button>
          )
        }
      >
        {text}
      </EmptyNote>
    </div>
  );
}

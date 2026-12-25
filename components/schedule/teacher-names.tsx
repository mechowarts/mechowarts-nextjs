import type { ChoiceOption } from "@/components/shared/choice";
import type { ShownTeacher } from "@/lib/schedule/teachers";
import { cn } from "@/lib/utils";
import TeacherAvatar from "./teacher-avatar";

/** Teachers as options for a `Choice`, with their pictures. */
export const teacherOptions = (teachers: (ShownTeacher & { id: string })[]) =>
  teachers.map(({ id, teacherName, photo }): ChoiceOption => [
    id,
    teacherName,
    <TeacherAvatar key={id} size="sm" name={teacherName} photo={photo} />,
  ]);

/** Course teachers in a line, each with their picture in a small circle. */
export default function TeacherNames({
  teachers,
  empty = "No teachers yet",
  className,
}: {
  teachers: ShownTeacher[];
  empty?: string;
  className?: string;
}) {
  if (!teachers.length)
    return empty && <span className={className}>{empty}</span>;
  return (
    <span
      className={cn(
        "flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1",
        className,
      )}
    >
      {teachers.map(({ teacherName, photo }, index) => (
        <span
          key={index}
          title={teacherName}
          className="flex max-w-full min-w-0 items-center gap-1.5"
        >
          <TeacherAvatar size="sm" name={teacherName} photo={photo} />
          <span className="truncate">{teacherName}</span>
        </span>
      ))}
    </span>
  );
}

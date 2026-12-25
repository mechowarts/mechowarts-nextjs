import Link from "next/link";
import TeacherNames from "@/components/schedule/teacher-names";
import { formatTime12 } from "@/lib/schedule/dates";
import type { ShownTeacher } from "@/lib/schedule/teachers";

/** The time, the course name, its code and room, then its teachers. */
export default function ClassRow({
  href,
  time,
  name,
  detail,
  teachers,
  status,
  done = false,
}: {
  href: string;
  /** 24-hour time. */
  time: string;
  name: string;
  detail: string;
  teachers: ShownTeacher[];
  status?: string;
  done?: boolean;
}) {
  return (
    <Link
      href={href}
      className="border-line group flex items-start gap-4 border-t py-3"
    >
      <time className="text-muted-foreground w-17 shrink-0 text-sm leading-6 tabular-nums">
        {formatTime12(time)}
      </time>
      <span className="min-w-0 flex-1">
        <span
          className={
            "block text-base font-semibold group-hover:underline group-hover:underline-offset-4 " +
            (done ? "text-muted-foreground" : "text-ink")
          }
        >
          {name}
        </span>
        <span className="text-muted-foreground block text-sm">{detail}</span>
        <TeacherNames
          teachers={teachers}
          empty=""
          className="text-muted-foreground mt-1 text-sm"
        />
      </span>
      {status && (
        <span
          className={
            "shrink-0 text-sm leading-6 " +
            (status === "Now"
              ? "text-ink font-semibold"
              : "text-muted-foreground")
          }
        >
          {status}
        </span>
      )}
    </Link>
  );
}

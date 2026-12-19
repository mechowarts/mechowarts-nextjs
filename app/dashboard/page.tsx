import Link from "next/link";
import { requireStudent } from "@/lib/student-session";

export default async function DashboardPage() {
  await requireStudent();

  return (
    <nav
      aria-label="Quick links"
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      {[
        [
          "Class Routine",
          "View weekly classes and labs.",
          "/dashboard/schedule/class-routine",
        ],
        [
          "Exam Schedule",
          "Check upcoming tests, finals and marks.",
          "/dashboard/schedule/exam-schedule",
        ],
        [
          "Theories",
          "Browse theory courses and syllabuses.",
          "/dashboard/theories",
        ],
        [
          "Sessionals",
          "Browse sessional courses and labs.",
          "/dashboard/sessional",
        ],
      ].map(([name, detail, href]) => (
        <Link
          key={href}
          href={href}
          className="bg-card hover:bg-accent rounded-xl border p-5"
        >
          <span className="font-semibold">{name}</span>
          <p className="text-muted-foreground mt-1 text-sm">{detail}</p>
        </Link>
      ))}
    </nav>
  );
}

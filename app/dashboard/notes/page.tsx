import ComingSoon from "@/components/dashboard/coming-soon";
import { requireStudent } from "@/lib/student-session";

export const metadata = { title: "Notes" };

export default async function NotesPage() {
  await requireStudent();
  return (
    <ComingSoon title="Notes">
      Lecture notes and study materials organized by course.
    </ComingSoon>
  );
}

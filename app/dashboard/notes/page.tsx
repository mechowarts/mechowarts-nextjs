import { FileText } from "lucide-react";
import ComingSoon from "@/components/dashboard/coming-soon";
import { requireStudent } from "@/lib/student-session";

export const metadata = { title: "Notes | Mechowarts" };

export default async function NotesPage() {
  await requireStudent();
  return (
    <ComingSoon icon={FileText}>
      Lecture notes and study materials organized by course.
    </ComingSoon>
  );
}

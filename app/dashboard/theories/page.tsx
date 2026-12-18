import { BookOpen } from "lucide-react";
import ComingSoon from "@/components/dashboard/coming-soon";
import { requireStudent } from "@/lib/student-session";

export const metadata = { title: "Theories | Mechowarts" };

export default async function TheoriesPage() {
  await requireStudent();
  return (
    <ComingSoon icon={BookOpen}>
      Reading materials and references for your theory courses.
    </ComingSoon>
  );
}

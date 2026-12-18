import { Calculator } from "lucide-react";
import ComingSoon from "@/components/dashboard/coming-soon";
import { requireStudent } from "@/lib/student-session";

export const metadata = { title: "Grade Calculator | Mechowarts" };

export default async function GradeCalculatorPage() {
  await requireStudent();
  return (
    <ComingSoon icon={Calculator}>
      Estimate your semester GPA from course credits and expected grades.
    </ComingSoon>
  );
}

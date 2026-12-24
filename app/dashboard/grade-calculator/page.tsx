import ComingSoon from "@/components/dashboard/coming-soon";
import { requireStudent } from "@/lib/student-session";

export const metadata = { title: "Grade calculator" };

export default async function GradeCalculatorPage() {
  await requireStudent();
  return (
    <ComingSoon title="Grade calculator">
      Estimate your semester GPA from course credits and expected grades.
    </ComingSoon>
  );
}

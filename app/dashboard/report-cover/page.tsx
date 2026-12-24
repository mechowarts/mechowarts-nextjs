import ComingSoon from "@/components/dashboard/coming-soon";
import { requireStudent } from "@/lib/student-session";

export const metadata = { title: "Report cover" };

export default async function ReportCoverGeneratorPage() {
  await requireStudent();
  return (
    <ComingSoon title="Report cover">
      Create a cover page for a lab report using your course and student
      details.
    </ComingSoon>
  );
}

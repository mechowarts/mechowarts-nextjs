import { FileOutput } from "lucide-react";
import ComingSoon from "@/components/dashboard/coming-soon";
import { requireStudent } from "@/lib/student-session";

export const metadata = { title: "Report Cover Generator | Mechowarts" };

export default async function ReportCoverGeneratorPage() {
  await requireStudent();
  return (
    <ComingSoon icon={FileOutput}>
      Create a cover page for a lab report using your course and student
      details.
    </ComingSoon>
  );
}

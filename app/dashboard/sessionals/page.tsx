import { FlaskConical } from "lucide-react";
import ComingSoon from "@/components/dashboard/coming-soon";
import { requireStudent } from "@/lib/student-session";

export const metadata = { title: "Sessionals | Mechowarts" };

export default async function SessionalsPage() {
  await requireStudent();
  return (
    <ComingSoon icon={FlaskConical}>
      Lab guides and experiment resources for your sessional courses.
    </ComingSoon>
  );
}

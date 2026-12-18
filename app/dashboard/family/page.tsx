import { Users } from "lucide-react";
import ComingSoon from "@/components/dashboard/coming-soon";
import { requireStudent } from "@/lib/student-session";

export const metadata = { title: "MTE Family | Mechowarts" };

export default async function MTEFamilyPage() {
  await requireStudent();
  return (
    <ComingSoon icon={Users}>
      A directory for finding classmates and other members of the Mechatronics
      department.
    </ComingSoon>
  );
}

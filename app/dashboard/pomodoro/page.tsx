import { Timer } from "lucide-react";
import ComingSoon from "@/components/dashboard/coming-soon";
import { requireStudent } from "@/lib/student-session";

export const metadata = { title: "Pomodoro Timer | Mechowarts" };

export default async function PomodoroTimerPage() {
  await requireStudent();
  return (
    <ComingSoon icon={Timer}>
      Plan focused study sessions with timed breaks.
    </ComingSoon>
  );
}

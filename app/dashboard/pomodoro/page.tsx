import { ChartColumn } from "lucide-react";
import { requireStudent } from "@/lib/student-session";
import { getScheduleAccess } from "@/lib/schedule/access";
import { activeTimer, tags } from "@/lib/focus/data";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import HeaderActions from "@/components/dashboard/header-actions";
import FocusTimer from "./timer";

export const metadata = { title: "Pomodoro | Mechowarts" };
export default async function Pomodoro({
  searchParams,
}: {
  searchParams: Promise<{ course?: string }>;
}) {
  await requireStudent();
  const access = await getScheduleAccess();
  if (!access) return null;
  const roll = access.studentId.slice(8);
  const [courses, active, { course }] = await Promise.all([
    tags(access.ownSeries),
    activeTimer(roll),
    searchParams,
  ]);
  const selected = courses.find((c) => c.id === course)?.id;
  return (
    <div className="mx-auto w-full">
      <HeaderActions>
        <Button
          asChild
          variant="outline"
          size="sm"
          title="Stats and leaderboard"
        >
          <Link
            href="/dashboard/pomodoro/stats"
            aria-label="Stats and leaderboard"
          >
            <ChartColumn data-icon="inline-start" /> Stats
          </Link>
        </Button>
      </HeaderActions>
      <FocusTimer
        roll={roll}
        courses={courses}
        initial={active.session}
        selected={selected}
        serverNow={active.now}
      />
    </div>
  );
}

import { requireStudent } from "@/lib/student-session";
import { getScheduleAccess } from "@/lib/schedule/access";
import { activeTimer, focusToday, tags } from "@/lib/focus/data";
import FocusTimer from "./timer";

export const metadata = { title: "Focus timer" };
export default async function Pomodoro({
  searchParams,
}: {
  searchParams: Promise<{ course?: string }>;
}) {
  await requireStudent();
  const access = await getScheduleAccess();
  if (!access) return null;
  const roll = access.studentId.slice(8);
  const [courses, active, today, { course }] = await Promise.all([
    tags(access.ownSeries),
    activeTimer(roll),
    focusToday(roll),
    searchParams,
  ]);
  const selected = courses.find((c) => c.id === course)?.id;
  return (
    <FocusTimer
      roll={roll}
      courses={courses}
      initial={active.session}
      selected={selected}
      today={today}
      serverNow={active.now}
    />
  );
}

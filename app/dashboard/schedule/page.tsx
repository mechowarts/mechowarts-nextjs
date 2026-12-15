import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { requireStudent } from "@/lib/student-session";

export default async function ScheduleLandingPage() {
  await requireStudent();
  const store = await cookies();
  const lastPage = store.get("schedule_last_page")?.value;
  if (lastPage === "exam-schedule") {
    redirect("/dashboard/schedule/exam-schedule");
  }
  redirect("/dashboard/schedule/class-routine");
}

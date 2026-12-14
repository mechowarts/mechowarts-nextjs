import { requireStudent } from "@/lib/student-session";

export default async function DashboardPage() {
  await requireStudent();

  return <div>Home</div>;
}

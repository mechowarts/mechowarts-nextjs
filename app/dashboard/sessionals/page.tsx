import { requireStudent } from "@/lib/student-session";
import CourseResourceView from "@/components/schedule/course-resource-view";

export const metadata = { title: "Sessionals | Mechowarts" };

export default async function SessionalsPage({
  searchParams,
}: {
  searchParams: Promise<{ series?: string; level?: string; course?: string }>;
}) {
  await requireStudent();
  return <CourseResourceView type="lab" searchParams={searchParams} />;
}

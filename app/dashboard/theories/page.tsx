import { requireStudent } from "@/lib/student-session";
import CourseResourceView from "@/components/schedule/course-resource-view";

export const metadata = { title: "Theories | Mechowarts" };

export default async function TheoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ series?: string; level?: string; course?: string }>;
}) {
  await requireStudent();
  return <CourseResourceView type="theory" searchParams={searchParams} />;
}

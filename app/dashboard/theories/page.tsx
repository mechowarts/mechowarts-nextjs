import { requireStudent } from "@/lib/student-session";
import CourseResourceView, {
  type CourseParams,
} from "@/components/schedule/course-resource-view";

export const metadata = { title: "Theories" };

export default async function TheoriesPage({
  searchParams,
}: {
  searchParams: Promise<CourseParams>;
}) {
  await requireStudent();
  return <CourseResourceView type="theory" searchParams={searchParams} />;
}

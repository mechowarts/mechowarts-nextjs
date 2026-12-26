import { requireStudent } from "@/lib/student-session";
import CourseResourceView, {
  type CourseParams,
} from "@/components/schedule/course-resource-view";

export const metadata = { title: "Sessionals | Mechowarts" };

export default async function SessionalsPage({
  searchParams,
}: {
  searchParams: Promise<CourseParams>;
}) {
  await requireStudent();
  return <CourseResourceView type="lab" searchParams={searchParams} />;
}

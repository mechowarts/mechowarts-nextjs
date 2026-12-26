import NoAccess from "@/components/dashboard/no-access";
import { requireStudent } from "@/lib/student-session";
import { getScheduleAccess } from "@/lib/schedule/access";
import TeacherDirectory from "@/components/admin/teacher-directory";
import { asc, eq, notExists, sql } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { teacherAssignments, teachers } from "@/db/schema";

export const metadata = { title: "Course teachers" };
export default async function Page() {
  await requireStudent();
  const access = await getScheduleAccess();
  if (!access || (!access.isAdmin && !access.editableSeries.length))
    return <NoAccess />;
  const db = getScheduleDb();
  const directory = await db
    .select({
      name: teachers.name,
      fullName: teachers.fullName,
      ruetProfile: teachers.ruetProfile,
      version: teachers.version,
      unused: sql<boolean>`${notExists(
        db
          .select({ id: teacherAssignments.id })
          .from(teacherAssignments)
          .where(eq(teacherAssignments.teacherName, teachers.name)),
      )}`,
    })
    .from(teachers)
    .orderBy(asc(teachers.name));
  return (
    <div className="mx-auto max-w-[70rem]">
      <TeacherDirectory directory={directory} canEdit={access.isAdmin} />
    </div>
  );
}

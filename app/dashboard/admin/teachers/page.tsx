import NoAccess from "@/components/dashboard/no-access";
import { requireStudent } from "@/lib/student-session";
import { getScheduleAccess } from "@/lib/schedule/access";
import TeacherDirectory from "@/components/admin/teacher-directory";
import { asc } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { teachers } from "@/db/schema";

export const metadata = { title: "Teachers, administration" };
export default async function Page() {
  await requireStudent();
  const access = await getScheduleAccess();
  if (!access || (!access.isAdmin && !access.editableSeries.length))
    return <NoAccess />;
  const directory = await getScheduleDb()
    .select({
      name: teachers.name,
      fullName: teachers.fullName,
      ruetProfile: teachers.ruetProfile,
      version: teachers.version,
    })
    .from(teachers)
    .orderBy(asc(teachers.name));
  return (
    <div className="mx-auto max-w-[70rem]">
      <TeacherDirectory directory={directory} canEdit={access.isAdmin} />
    </div>
  );
}

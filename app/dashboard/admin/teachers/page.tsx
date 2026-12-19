import { redirect } from "next/navigation";
import { requireStudent } from "@/lib/student-session";
import { getScheduleAccess } from "@/lib/schedule/access";
import TeacherDirectory from "@/components/admin/teacher-directory";
import { asc } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { teachers } from "@/db/schema";
export default async function Page() {
  await requireStudent();
  const access = await getScheduleAccess();
  if (!access || (!access.isAdmin && !access.editableSeries.length))
    redirect("/dashboard");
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
    <div className="mx-auto max-w-6xl">
      <TeacherDirectory directory={directory} canEdit={access.isAdmin} />
    </div>
  );
}

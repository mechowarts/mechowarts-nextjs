import { redirect } from "next/navigation";
import { requireStudent } from "@/lib/student-session";
import { getScheduleAccess } from "@/lib/schedule/access";
import Users from "./users";
import AdminPanel from "@/components/admin/admin-panel";
import { getRoleAssignments } from "@/lib/schedule/admin-data";
import { isScheduleAdminEmail } from "@/lib/schedule/config";
import { registeredUsers } from "@/lib/student-directory";

export default async function RollAccessPage() {
  await requireStudent();
  const access = await getScheduleAccess();
  if (!access || (!access.isAdmin && !access.editableSeries.length))
    redirect("/dashboard");
  const [{ users, incomplete }, roles] = await Promise.all([
    registeredUsers(access.isAdmin ? null : access.editableSeries),
    getRoleAssignments(access.editableSeries),
  ]);
  const administrator =
    users.find(
      (user) =>
        user.google && isScheduleAdminEmail(user.roll + "@student.ruet.ac.bd"),
    )?.roll ?? null;
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8 [&>section]:w-full">
      {access.isAdmin && (
        <AdminPanel
          series={access.configuredSeriesCodes}
          roles={roles}
          users={users}
        />
      )}
      <Users
        users={users}
        roles={roles}
        series={access.configuredSeriesCodes}
        administrator={administrator}
        incomplete={incomplete}
        admin={access.isAdmin}
      />
    </div>
  );
}

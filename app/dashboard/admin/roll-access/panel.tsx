import NoAccess from "@/components/dashboard/no-access";
import { requireStudent } from "@/lib/student-session";
import { getScheduleAccess } from "@/lib/schedule/access";
import Users from "./users";
import PageHeader from "@/components/shared/page-header";
import AdminPanel from "@/components/admin/admin-panel";
import { getRoleAssignments } from "@/lib/schedule/admin-data";
import { isScheduleAdminEmail } from "@/lib/schedule/config";
import { registeredUsers } from "@/lib/student-directory";

export const metadata = { title: "Users" };

export default async function RollAccessPage() {
  await requireStudent();
  const access = await getScheduleAccess();
  if (!access || (!access.isAdmin && !access.editableSeries.length))
    return <NoAccess />;
  const [{ users, incomplete }, roles] = await Promise.all([
    registeredUsers(access.isAdmin ? null : access.editableSeries),
    getRoleAssignments(access.editableSeries),
  ]);
  const pending = users.filter(
    (user) => user.account?.approved === false,
  ).length;
  const administrator =
    users.find(
      (user) =>
        user.google && isScheduleAdminEmail(user.roll + "@student.ruet.ac.bd"),
    )?.roll ?? null;
  return (
    <div className="mx-auto flex max-w-[70rem] flex-col gap-10">
      <PageHeader
        title={
          pending
            ? pending +
              (pending === 1 ? " student is" : " students are") +
              " waiting for approval"
            : "Users"
        }
        detail={
          access.isAdmin
            ? "Approve accounts, choose representatives and add series."
            : "Approve the accounts of your series."
        }
      />
      <Users
        users={users}
        roles={roles}
        series={access.configuredSeriesCodes}
        administrator={administrator}
        incomplete={incomplete}
        admin={access.isAdmin}
      >
        {access.isAdmin && (
          <AdminPanel
            series={access.configuredSeriesCodes}
            roles={roles}
            users={users}
          />
        )}
      </Users>
    </div>
  );
}

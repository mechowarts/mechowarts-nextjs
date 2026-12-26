import NoAccess from "@/components/dashboard/no-access";
import { requireStudent } from "@/lib/student-session";
import { getScheduleDb } from "@/db";
import { openSales } from "@/lib/notes/buyers";
import { getScheduleAccess } from "@/lib/schedule/access";
import Users from "./users";
import PageHeader from "@/components/shared/page-header";
import AdminPanel from "@/components/admin/admin-panel";
import { getEmptySeries, getRoleAssignments } from "@/lib/schedule/admin-data";
import { isScheduleAdminEmail } from "@/lib/schedule/config";
import { isWaiting } from "@/lib/roll-rules";
import { registeredUsers } from "@/lib/student-directory";

export const metadata = { title: "Users" };

export default async function RollAccessPage() {
  await requireStudent();
  const access = await getScheduleAccess();
  if (!access || (!access.isAdmin && !access.editableSeries.length))
    return <NoAccess />;
  const [{ users, incomplete }, roles, empty] = await Promise.all([
    registeredUsers(access.isAdmin ? null : access.editableSeries),
    getRoleAssignments(access.editableSeries),
    access.isAdmin ? getEmptySeries() : [],
  ]);
  // Somebody with a Google account can still sign in and answer.
  const sales = await openSales(
    getScheduleDb(),
    users.filter((user) => !user.google).map(({ roll }) => roll),
  );
  const pending = users.filter(isWaiting).length;
  const administrator =
    users.find(
      (user) =>
        user.google && isScheduleAdminEmail(user.roll + "@student.ruet.ac.bd"),
    )?.roll ?? null;
  return (
    <div className="mx-auto flex max-w-[90rem] flex-col gap-8">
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
        sales={sales}
        series={access.configuredSeriesCodes}
        administrator={administrator}
        incomplete={incomplete}
        admin={access.isAdmin}
        me={access.studentId.slice("student:".length)}
      >
        {access.isAdmin && (
          <AdminPanel
            series={access.configuredSeriesCodes}
            empty={empty}
            roles={roles}
            users={users}
          />
        )}
      </Users>
    </div>
  );
}

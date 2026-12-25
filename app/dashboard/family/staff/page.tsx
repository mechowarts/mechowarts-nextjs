import Directory from "../directory";
import PageHeader from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { contactLines } from "../contact-lines";
import { ArrowUpRight } from "lucide-react";
import { requireStudent } from "@/lib/student-session";
import { getScheduleAccess } from "@/lib/schedule/access";
import { getStaffRows } from "@/lib/student-profile-data";
import StaffAddForm from "@/components/staff-add-form";
import PersonCard from "@/components/shared/person-card";
import directory from "@/data/ruet-staff.json";

export const metadata = { title: "Staff" };

function normalized(value: string) {
  return value.toLowerCase().replace(/[.\s-]+/g, "");
}

export default async function FamilyStaffPage() {
  await requireStudent();
  const access = await getScheduleAccess();
  if (!access) return null;
  const canManageStaff = access.isAdmin || access.repSeries.length > 0;
  const rows = await getStaffRows();
  const local = rows.filter(
    (row) =>
      !directory.members.some(
        (member) =>
          normalized(row.name) === normalized(member.name) &&
          (!row.role || normalized(row.role) === normalized(member.role)) &&
          (!row.contact ||
            [member.email, member.phone, member.office].some(
              (value) => normalized(value) === normalized(row.contact!),
            )),
      ),
  );
  return (
    <div className="mx-auto flex max-w-[70rem] flex-col gap-6">
      <PageHeader
        title="Staff"
        detail="Officers and staff of Mechatronics Engineering"
        actions={
          <>
            <Button asChild variant="outline">
              <a href={directory.source} target="_blank" rel="noreferrer">
                RUET directory <ArrowUpRight aria-hidden />
              </a>
            </Button>
            {canManageStaff && <StaffAddForm />}
          </>
        }
      />
      <Directory
        label="staff"
        placeholder="Name, role, office or phone"
        groups={[
          {
            title: "Officers and staff",
            members: directory.members.map((member) => ({
              id: member.id,
              name: member.name,
              keywords: [
                member.role,
                member.office,
                member.phone,
                member.email,
              ],
              card: (
                <PersonCard
                  name={member.name}
                  photo={member.photo}
                  detail={member.role}
                  lines={contactLines(member)}
                />
              ),
            })),
          },
          {
            title: "Additional staff",
            members: local.map((row) => ({
              id: row.id,
              name: row.name,
              keywords: [row.role, row.contact],
              card: (
                <PersonCard
                  name={row.name}
                  detail={[row.role, row.contact].filter(Boolean).join(" · ")}
                />
              ),
            })),
          },
        ]}
      />
    </div>
  );
}

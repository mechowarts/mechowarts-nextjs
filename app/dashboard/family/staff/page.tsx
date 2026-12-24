import Directory from "../directory";
import ContactDetails from "../contact-details";
import { ArrowUpRight } from "lucide-react";
import { requireStudent } from "@/lib/student-session";
import { getScheduleAccess } from "@/lib/schedule/access";
import { getStaffRows } from "@/lib/student-profile-data";
import StaffAddForm from "@/components/staff-add-form";
import TeacherAvatar from "@/components/schedule/teacher-avatar";
import directory from "@/data/ruet-staff.json";

export const metadata = { title: "MTE Family · Staff | Mechowarts" };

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
    <div className="mx-auto flex max-w-6xl flex-col gap-6 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-muted-foreground">
          Officers and staff of Mechatronics Engineering
        </p>
        <a
          href={directory.source}
          target="_blank"
          rel="noreferrer"
          className="text-primary inline-flex items-center gap-1 font-medium hover:underline"
        >
          RUET directory <ArrowUpRight className="size-4" aria-hidden />
        </a>
      </div>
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
                <>
                  <div className="flex items-center gap-3 [&_[data-slot=avatar]]:size-12">
                    <TeacherAvatar
                      name={member.name}
                      photo={member.photo ?? undefined}
                    />
                    <div>
                      <h3 className="font-semibold">{member.name}</h3>
                      <p className="text-muted-foreground mt-1 text-xs">
                        {member.role}
                      </p>
                    </div>
                  </div>
                  <ContactDetails {...member} />
                </>
              ),
            })),
          },
          {
            title: "Additional staff",
            intro: canManageStaff && <StaffAddForm />,
            members: local.map((row) => ({
              id: row.id,
              name: row.name,
              keywords: [row.role, row.contact],
              card: (
                <div className="wrap-anywhere">
                  <h3 className="font-semibold">{row.name}</h3>
                  <p className="text-muted-foreground mt-1 text-xs">
                    {[row.role, row.contact].filter(Boolean).join(" · ")}
                  </p>
                </div>
              ),
            })),
          },
        ]}
      />
    </div>
  );
}

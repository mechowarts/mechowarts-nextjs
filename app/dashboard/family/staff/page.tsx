import Directory from "../directory";
import { contactLines } from "../contact-lines";
import { ArrowUpRight, Contact } from "lucide-react";
import { requireStudent } from "@/lib/student-session";
import { getScheduleAccess } from "@/lib/schedule/access";
import { getStaffRows } from "@/lib/student-profile-data";
import PersonCard from "@/components/shared/person-card";
import PersonDetails from "@/components/shared/person-details";
import directory from "@/data/ruet-staff.json";

export const metadata = { title: "Staff" };

function normalized(value: string) {
  return value.toLowerCase().replace(/[.\s-]+/g, "");
}

export default async function FamilyStaffPage() {
  await requireStudent();
  const access = await getScheduleAccess();
  if (!access) return null;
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
    <div className="mx-auto flex max-w-[90rem] flex-col gap-6">
      <h1 className="sr-only">Staff</h1>
      <Directory
        label="staff"
        placeholder="Search staff"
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
                >
                  <PersonDetails lines={contactLines(member)} />
                </PersonCard>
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
                <PersonCard name={row.name} detail={row.role}>
                  <PersonDetails
                    lines={[
                      {
                        icon: Contact,
                        label: "Contact",
                        text: row.contact || "Contact not listed",
                      },
                    ]}
                  />
                </PersonCard>
              ),
            })),
          },
        ]}
      />
      <a
        href={directory.source}
        target="_blank"
        rel="noreferrer"
        className="section-link w-fit"
      >
        RUET directory <ArrowUpRight aria-hidden className="size-4" />
      </a>
    </div>
  );
}

import DirectorySearch, {
  directoryOptions,
  type DirectoryProps,
} from "../directory-search";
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

export default async function FamilyStaffPage(props: DirectoryProps = {}) {
  const { q, sorted, matches, order } = await directoryOptions(props);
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
  const members = order(
    directory.members.filter((m) => matches(m.name, m.role, m.office)),
    (m) => m.name,
  );
  const additional = order(
    local.filter((m) => matches(m.name, m.role)),
    (m) => m.name,
  );
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 text-sm">
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold">Officers and staff</h2>
          <a
            href={directory.source}
            target="_blank"
            rel="noreferrer"
            className="text-primary inline-flex items-center gap-1 font-medium hover:underline"
          >
            RUET directory <ArrowUpRight className="size-4" aria-hidden />
          </a>
        </div>
        <DirectorySearch
          page="staff"
          q={q}
          sorted={sorted}
          count={members.length + additional.length}
        />
        {members.length > 0 && (
          <ul className="bg-card mt-4 grid divide-y rounded-xl border lg:grid-cols-2 lg:[&>li]:border-b lg:[&>li:last-child]:border-b-0 lg:[&>li:nth-child(odd)]:border-r lg:[&>li:nth-last-child(2):nth-child(odd)]:border-b-0">
            {members.map((member) => (
              <li key={member.id} className="min-w-0 p-4 sm:p-5">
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
              </li>
            ))}
          </ul>
        )}
      </section>
      {(canManageStaff || additional.length > 0) && (
        <section className="flex flex-col gap-3">
          <h2 className="text-base font-semibold">Additional staff</h2>
          {canManageStaff && <StaffAddForm />}
          {additional.length > 0 && (
            <ul className="bg-card divide-y rounded-xl border">
              {additional.map((row) => (
                <li key={row.id} className="px-4 py-3 wrap-anywhere">
                  <p className="font-semibold">{row.name}</p>
                  <p className="text-muted-foreground text-xs">
                    {[row.role, row.contact].filter(Boolean).join(" · ")}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}

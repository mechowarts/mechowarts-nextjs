import DirectorySearch, {
  directoryOptions,
  type DirectoryProps,
} from "../directory-search";
import faculty from "@/data/ruet-faculty.json";
import directory from "@/data/ruet-teacher-contacts.json";
import { requireStudent, getStudentSession } from "@/lib/student-session";
import TeacherAvatar from "@/components/schedule/teacher-avatar";
import { ArrowUpRight } from "lucide-react";
import ContactDetails from "../contact-details";

export const metadata = { title: "MTE Family · Teachers | Mechowarts" };
const contacts = new Map(
  directory.members.map((member) => [member.profile, member]),
);
const teachers = faculty
  .filter((t) => t.department === "MTE")
  .map((t) => ({ ...t, ...contacts.get(t.profile) }));
const ranks = [
  "Professor",
  "Associate Professor",
  "Assistant Professor",
  "Lecturer",
];
const groups = [...new Set(teachers.map((t) => t.designation))].sort((a, b) => {
  const order = (role: string) =>
    ranks.includes(role) ? ranks.indexOf(role) : ranks.length;
  return order(a) - order(b) || a.localeCompare(b);
});

export default async function FamilyTeachersPage(props: DirectoryProps = {}) {
  const { q, sorted, matches, order } = await directoryOptions(props);
  await requireStudent();
  if ((await getStudentSession())?.pendingApproval) return null;
  const results = order(
    teachers.filter((t) => matches(t.fullName, t.designation, t.office)),
    (t) => t.fullName,
  );
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-muted-foreground">
          Mechatronics Engineering · {teachers.length} faculty members
        </p>
        <a
          href={directory.source}
          target="_blank"
          rel="noreferrer"
          className="text-primary inline-flex items-center gap-1 font-medium hover:underline"
        >
          RUET directory <ArrowUpRight aria-hidden className="size-4" />
        </a>
      </div>
      <DirectorySearch
        page="teachers"
        q={q}
        sorted={sorted}
        count={results.length}
      />
      {groups.map((role) => {
        const members = results.filter((t) => t.designation === role);
        if (!members.length) return null;
        return (
          <section key={role} aria-label={role}>
            <h2 className="mb-3 flex items-center gap-2 text-base font-semibold">
              {role}
              <span className="text-muted-foreground text-sm font-normal">
                {members.length}
              </span>
            </h2>
            <ul className="bg-card grid divide-y rounded-xl border lg:grid-cols-2 lg:[&>li]:border-b lg:[&>li:last-child]:border-b-0 lg:[&>li:nth-child(odd)]:border-r lg:[&>li:nth-last-child(2):nth-child(odd)]:border-b-0">
              {members.map((t) => (
                <li key={t.profile} className="min-w-0 p-4 sm:p-5">
                  <a
                    href={t.profile}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-primary flex items-center gap-3 rounded-lg [&_[data-slot=avatar]]:size-12"
                  >
                    <TeacherAvatar name={t.fullName} photo={t.photo} />
                    <h3 className="min-w-0 flex-1 font-semibold">
                      {t.fullName}
                    </h3>
                    <ArrowUpRight
                      aria-label="RUET profile"
                      className="text-primary size-4"
                    />
                  </a>
                  <ContactDetails
                    phone={t.phone ?? ""}
                    email={t.email ?? ""}
                    office={t.office ?? ""}
                  />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

import Directory from "../directory";
import { Button } from "@/components/ui/button";
import faculty from "@/data/ruet-faculty.json";
import directory from "@/data/ruet-teacher-contacts.json";
import { requireStudent, getStudentSession } from "@/lib/student-session";
import PersonCard from "@/components/shared/person-card";
import PersonDetails from "@/components/shared/person-details";
import { ArrowUpRight } from "lucide-react";
import { contactLines } from "../contact-lines";

export const metadata = { title: "Teachers" };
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

export default async function FamilyTeachersPage() {
  await requireStudent();
  if ((await getStudentSession())?.pendingApproval) return null;
  return (
    <div className="mx-auto flex max-w-[90rem] flex-col gap-6">
      <h1 className="sr-only">Teachers</h1>
      <Directory
        label="teachers"
        placeholder="Search teachers"
        groups={groups.map((role) => ({
          title: role,
          members: teachers
            .filter((t) => t.designation === role)
            .map((t) => ({
              id: t.profile,
              name: t.fullName,
              keywords: [t.designation, t.office, t.phone, t.email],
              card: (
                <PersonCard
                  name={t.fullName}
                  photo={t.photo}
                  detail={t.designation}
                >
                  <PersonDetails lines={contactLines(t)} />
                  <Button asChild variant="outline">
                    <a href={t.profile} target="_blank" rel="noreferrer">
                      RUET profile <ArrowUpRight aria-hidden />
                    </a>
                  </Button>
                </PersonCard>
              ),
            })),
        }))}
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

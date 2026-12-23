import DirectorySearch, {
  directoryOptions,
  type DirectoryProps,
} from "../directory-search";
import Link from "next/link";
import { UserRoundPen, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getStudentSession, requireStudent } from "@/lib/student-session";
import { studentDirectory, studentRoll } from "@/lib/student-directory";
import {
  directoryRows,
  type ProfileFieldRow,
} from "@/lib/student-profile-data";
import { visibleDetails } from "@/lib/student-profile";
import TeacherAvatar from "@/components/schedule/teacher-avatar";

export const metadata = { title: "MTE Family · Students | Mechowarts" };
export default async function FamilyStudentsPage(props: DirectoryProps = {}) {
  const { q, sorted, matches, order } = await directoryOptions(props);
  await requireStudent();
  const session = await getStudentSession();
  if (!session?.allowed || session.pendingApproval || !session.profile)
    return null;
  const viewer = studentRoll(session.profile);
  const [{ people, incomplete }, rows] = await Promise.all([
    studentDirectory(),
    directoryRows(),
  ]);
  const byRoll = new Map<string, ProfileFieldRow[]>();
  for (const row of rows) {
    const fields = byRoll.get(row.roll) ?? [];
    fields.push(row);
    byRoll.set(row.roll, fields);
  }
  const shared = people.flatMap((person) => {
    const fields = visibleDetails(
      byRoll.get(person.roll) ?? [],
      viewer,
      person.roll,
    );
    return fields
      ? [{ ...person, fields, series: person.roll.slice(0, 2) }]
      : [];
  });
  const students = order(
    shared.filter((p) => matches(p.name, p.roll)),
    (p) => p.name,
  );
  const series = [...new Set(students.map((p) => p.series))].sort().reverse();
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground text-sm">
          Students who have shared their profile with you.
        </p>
        <Button asChild variant="outline" size="sm">
          <Link href="/dashboard/profile">
            <UserRoundPen />
            My profile
          </Link>
        </Button>
      </div>
      {incomplete && (
        <p role="status" className="text-muted-foreground text-sm">
          Some profiles could not be loaded. Refresh to try again.
        </p>
      )}
      <DirectorySearch
        page="students"
        q={q}
        sorted={sorted}
        count={students.length}
      />
      {!q && !series.length && (
        <div className="bg-card text-muted-foreground flex flex-col items-center gap-3 rounded-xl border border-dashed p-10 text-center text-sm">
          <Users className="size-6" />
          No shared profiles yet.
        </div>
      )}
      {series.map((code) => {
        const members = students.filter((p) => p.series === code);
        return (
          <section key={code}>
            <h2 className="mb-3 flex items-center gap-2 font-semibold">
              {code} Series
              <span className="text-muted-foreground text-sm font-normal">
                {members.length}
              </span>
            </h2>
            <ul className="bg-card grid divide-y rounded-xl border lg:grid-cols-2 lg:[&>li]:border-b lg:[&>li:last-child]:border-b-0 lg:[&>li:nth-child(odd)]:border-r lg:[&>li:nth-last-child(2):nth-child(odd)]:border-b-0">
              {members.map((p) => (
                <li key={p.roll} className="min-w-0 p-4 text-sm sm:p-5">
                  <div className="flex items-center gap-3">
                    <TeacherAvatar name={p.name} photo={p.image ?? undefined} />
                    <div className="min-w-0">
                      <p className="font-semibold wrap-anywhere">{p.name}</p>
                      <p className="text-muted-foreground text-xs tabular-nums">
                        {p.roll}
                      </p>
                    </div>
                  </div>
                  {!!p.fields.length && (
                    <dl className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 border-t pt-3">
                      {p.fields.map((field) => (
                        <div className="contents" key={field.key}>
                          <dt className="text-muted-foreground">
                            {field.label}
                          </dt>
                          <dd className="wrap-anywhere">{field.value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

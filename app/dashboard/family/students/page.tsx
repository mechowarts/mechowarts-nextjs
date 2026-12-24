import Directory from "../directory";
import Link from "next/link";
import { MessageSquareText, UserRoundPen, Users } from "lucide-react";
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
export default async function FamilyStudentsPage() {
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
  const series = [...new Set(shared.map((p) => p.series))].sort().reverse();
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
      {!series.length ? (
        <div className="bg-card text-muted-foreground flex flex-col items-center gap-3 rounded-xl border border-dashed p-10 text-center text-sm">
          <Users className="size-6" />
          No shared profiles yet.
        </div>
      ) : (
        <Directory
          label="students"
          placeholder="Name, roll or shared detail"
          orders={["Name A–Z", "Roll number"]}
          orderBy="id"
          groups={series.map((code) => ({
            title: code + " Series",
            members: shared
              .filter((p) => p.series === code)
              .map((p) => ({
                id: p.roll,
                name: p.name,
                keywords: [
                  p.roll,
                  p.roll.replace(/^(\d{2})(\d{2})/, "$1-$2-"),
                  ...p.fields.map((field) => field.value),
                ],
                card: (
                  <>
                    <div className="flex items-center gap-3">
                      <TeacherAvatar
                        name={p.name}
                        photo={p.image ?? undefined}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold wrap-anywhere">{p.name}</p>
                        <p className="text-muted-foreground text-xs tabular-nums">
                          {p.roll}
                        </p>
                      </div>
                      {p.roll !== viewer && (
                        <Button asChild variant="ghost" size="icon-sm">
                          <Link
                            href={"/dashboard/chat?thread=" + p.roll}
                            aria-label={"Message " + p.name}
                          >
                            <MessageSquareText />
                          </Link>
                        </Button>
                      )}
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
                  </>
                ),
              })),
          }))}
        />
      )}
    </div>
  );
}

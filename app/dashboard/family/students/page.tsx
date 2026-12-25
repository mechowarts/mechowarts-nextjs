import Directory from "../directory";
import Link from "next/link";
import { MessageSquare, UserRoundPen } from "lucide-react";
import EmptyNote from "@/components/shared/empty-note";
import PageHeader from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { getStudentSession, requireStudent } from "@/lib/student-session";
import { studentDirectory, studentRoll } from "@/lib/student-directory";
import {
  directoryRows,
  type ProfileFieldRow,
} from "@/lib/student-profile-data";
import { visibleDetails } from "@/lib/student-profile";
import PersonCard from "@/components/shared/person-card";
import { profileIcons } from "@/components/shared/profile-icons";

export const metadata = { title: "Students" };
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
    <div className="mx-auto flex max-w-[70rem] flex-col gap-6">
      <PageHeader
        title="Students"
        detail="Everyone who shares their profile with you."
      />
      {incomplete && (
        <p role="status" className="text-muted-foreground text-sm">
          Some profiles could not be loaded. Refresh to try again.
        </p>
      )}
      {!series.length ? (
        <EmptyNote
          title="No shared profiles yet"
          action={
            <Button asChild>
              <Link href="/dashboard/profile">Open my profile</Link>
            </Button>
          }
        >
          Students appear here when they choose to share. You can be the first
          from your profile.
        </EmptyNote>
      ) : (
        <Directory
          label="students"
          placeholder="Name, roll or shared detail"
          orders={["Name, A to Z", "Roll number"]}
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
                  <PersonCard
                    name={p.name}
                    photo={p.image}
                    detail={p.roll}
                    lines={p.fields.map((field) => ({
                      icon: profileIcons[field.key],
                      label: field.label,
                      text: field.value,
                    }))}
                  >
                    <Button asChild variant="outline" className="sm:w-full">
                      {p.roll === viewer ? (
                        <Link href="/dashboard/profile">
                          <UserRoundPen aria-hidden /> Edit my card
                        </Link>
                      ) : (
                        <Link
                          href={"/dashboard/chat?thread=" + p.roll}
                          aria-label={"Message " + p.name}
                        >
                          <MessageSquare aria-hidden /> Message
                        </Link>
                      )}
                    </Button>
                  </PersonCard>
                ),
              })),
          }))}
        />
      )}
    </div>
  );
}

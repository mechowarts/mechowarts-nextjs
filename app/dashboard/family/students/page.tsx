import Directory from "../directory";
import Link from "next/link";
import { ChevronsUp, MessageSquare, UserRoundPen } from "lucide-react";
import EmptyNote from "@/components/shared/empty-note";
import { Button } from "@/components/ui/button";
import { getStudentSession, requireStudent } from "@/lib/student-session";
import { studentDirectory, studentRoll } from "@/lib/student-directory";
import {
  directoryRows,
  type ProfileFieldRow,
} from "@/lib/student-profile-data";
import { visibleDetails } from "@/lib/student-profile";
import { contactLink } from "@/lib/contact-links";
import { loadLevels } from "@/lib/xp/data";
import PersonCard from "@/components/shared/person-card";
import PersonDetails from "@/components/shared/person-details";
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
  const levels = await loadLevels(shared.map((p) => p.roll));
  const series = [...new Set(shared.map((p) => p.series))].sort().reverse();
  return (
    <div className="mx-auto flex max-w-[90rem] flex-col gap-6">
      <h1 className="sr-only">Students</h1>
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
        <>
          <p className="text-muted-foreground max-w-prose text-base">
            Only students who share their profile are here.
            {!shared.some(({ roll }) => roll === viewer) && (
              <>
                {" "}
                <Link
                  href="/dashboard/profile"
                  className="text-action underline max-lg:-my-2.5 max-lg:inline-block max-lg:py-2.5"
                >
                  Share yours
                </Link>
              </>
            )}
          </p>
          <Directory
            label="students"
            missing="Maybe they don’t share their profile. You can still find them in Chat."
            placeholder="Name, roll or blood group"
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
                    <PersonCard name={p.name} photo={p.image} detail={p.roll}>
                      <PersonDetails
                        lines={[
                          ...p.fields.map((field) => ({
                            icon: profileIcons[field.key],
                            label: field.label,
                            text: field.value,
                            href: contactLink(field.key, field.value),
                          })),
                          {
                            icon: ChevronsUp,
                            label: "Level",
                            text: String(levels.get(p.roll) ?? 1),
                          },
                        ]}
                      />
                      {!p.fields.length && (
                        <p className="text-muted-foreground text-base">
                          No other details shared yet.
                        </p>
                      )}
                      <Button asChild>
                        {p.roll === viewer ? (
                          <Link href="/dashboard/profile">
                            <UserRoundPen aria-hidden /> Edit my profile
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
        </>
      )}
    </div>
  );
}

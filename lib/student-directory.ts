import "server-only";
import { clerkClient, type User } from "@clerk/nextjs/server";
import { and, eq, isNotNull } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { rollAccounts } from "@/db/schema";
import {
  STUDENT_EMAIL_REGEX,
  type StudentProfile,
} from "@/lib/student-session";

export function studentRoll(profile: StudentProfile) {
  const roll = profile.roll ?? profile.email.split("@")[0];
  if (!/^\d{2}08\d{3}$/.test(roll)) throw new Error("Invalid student roll.");
  return roll;
}

function clerkStudent(user: User) {
  const primary = user.primaryEmailAddress;
  if (
    user.banned ||
    user.locked ||
    primary?.verification?.status !== "verified" ||
    !STUDENT_EMAIL_REGEX.test(primary.emailAddress)
  )
    return null;
  const roll = primary.emailAddress.slice(0, 7);
  return {
    roll,
    name: user.fullName?.trim() || roll,
    image: user.imageUrl || null,
    id: user.id,
  };
}

export async function verifiedClerkStudent(roll: string) {
  const client = await clerkClient();
  const result = await client.users.getUserList({
    emailAddress: [roll + "@student.ruet.ac.bd"],
    limit: 10,
  });
  return result.data
    .map(clerkStudent)
    .find((student) => student?.roll === roll);
}

export async function approvedRoll(roll: string) {
  const [row] = await getScheduleDb()
    .select({ id: rollAccounts.id })
    .from(rollAccounts)
    .where(
      and(eq(rollAccounts.roll, roll), isNotNull(rollAccounts.approvedBy)),
    );
  return row ? "roll:" + row.id : null;
}

export async function studentDirectory() {
  const rows = await getScheduleDb()
    .select({ roll: rollAccounts.roll, name: rollAccounts.fullName })
    .from(rollAccounts)
    .where(isNotNull(rollAccounts.approvedBy));
  const people = new Map<
    string,
    { roll: string; name: string; image: string | null }
  >(rows.map((row) => [row.roll, { ...row, image: null }]));
  let incomplete = false;
  try {
    const client = await clerkClient();
    let offset = 0;
    while (true) {
      const { data, totalCount } = await client.users.getUserList({
        limit: 100,
        offset,
        orderBy: "+created_at",
      });
      for (const user of data) {
        const student = clerkStudent(user);
        if (!student) continue;
        const { roll, name, image } = student;
        people.set(roll, {
          roll,
          name: name === roll ? (people.get(roll)?.name ?? roll) : name,
          image,
        });
      }
      offset += data.length;
      if (!data.length || offset >= totalCount) break;
    }
  } catch {
    incomplete = true;
  }
  return {
    people: [...people.values()].sort((a, b) => a.name.localeCompare(b.name)),
    incomplete,
  };
}

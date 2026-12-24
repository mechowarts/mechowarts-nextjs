import "server-only";
import { clerkClient, type User } from "@clerk/nextjs/server";
import { and, asc, eq, inArray, isNotNull } from "drizzle-orm";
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

// Returns everyone loaded so far, marked incomplete, if Clerk stops responding.
async function clerkStudents() {
  const students: NonNullable<ReturnType<typeof clerkStudent>>[] = [];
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
        if (student) students.push(student);
      }
      offset += data.length;
      if (!data.length || offset >= totalCount) break;
    }
    return { students, incomplete: false };
  } catch {
    return { students, incomplete: true };
  }
}

export interface RegisteredUser {
  roll: string;
  name: string;
  image: string | null;
  google: boolean;
  account: { id: string; approved: boolean } | null;
}

/** Everyone with a Google or roll login, one row per roll. */
export async function registeredUsers(
  seriesCodes: string[] | null,
): Promise<{ users: RegisteredUser[]; incomplete: boolean }> {
  const [accounts, { students, incomplete }] = await Promise.all([
    getScheduleDb()
      .select({
        id: rollAccounts.id,
        roll: rollAccounts.roll,
        name: rollAccounts.fullName,
        approvedBy: rollAccounts.approvedBy,
      })
      .from(rollAccounts)
      .where(
        seriesCodes ? inArray(rollAccounts.seriesCode, seriesCodes) : undefined,
      )
      .orderBy(asc(rollAccounts.roll)),
    clerkStudents(),
  ]);
  const users = new Map<string, RegisteredUser>(
    accounts.map(({ id, roll, name, approvedBy }) => [
      roll,
      {
        roll,
        name,
        image: null,
        google: false,
        account: { id, approved: !!approvedBy },
      },
    ]),
  );
  for (const { roll, name, image } of students) {
    if (seriesCodes && !seriesCodes.includes(roll.slice(0, 2))) continue;
    const existing = users.get(roll);
    users.set(roll, {
      roll,
      name: name === roll ? (existing?.name ?? roll) : name,
      image,
      google: true,
      account: existing?.account ?? null,
    });
  }
  return {
    users: [...users.values()].sort((a, b) => a.roll.localeCompare(b.roll)),
    incomplete,
  };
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
  const { students, incomplete } = await clerkStudents();
  for (const { roll, name, image } of students)
    people.set(roll, {
      roll,
      name: name === roll ? (people.get(roll)?.name ?? roll) : name,
      image,
    });
  return {
    people: [...people.values()].sort((a, b) => a.name.localeCompare(b.name)),
    incomplete,
  };
}

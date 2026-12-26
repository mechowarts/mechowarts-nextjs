import "server-only";
import { clerkClient, type User } from "@clerk/nextjs/server";
import { and, asc, eq, inArray, isNotNull, sql, type SQL } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { rollAccounts, studentDataLinks } from "@/db/schema";
import { guestMode } from "@/lib/guest-rules";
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
  if (guestMode()) return undefined;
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

const PAGE = 100;
// Returns everyone loaded so far, marked incomplete, if Clerk stops responding.
async function loadClerkStudents(): Promise<{
  students: NonNullable<ReturnType<typeof clerkStudent>>[];
  incomplete: boolean;
}> {
  if (guestMode()) return { students: [], incomplete: false };
  try {
    const client = await clerkClient();
    const page = (offset: number) =>
      client.users.getUserList({ limit: PAGE, offset, orderBy: "+created_at" });
    const first = await page(0);
    const rest = await Promise.allSettled(
      Array.from(
        { length: Math.max(0, Math.ceil(first.totalCount / PAGE) - 1) },
        (_, i) => page((i + 1) * PAGE),
      ),
    );
    const loaded = rest.flatMap((result) =>
      result.status === "fulfilled" ? [result.value] : [],
    );
    return {
      students: [first, ...loaded].flatMap(({ data }) =>
        data.flatMap((user) => clerkStudent(user) ?? []),
      ),
      incomplete: loaded.length < rest.length,
    };
  } catch {
    return { students: [], incomplete: true };
  }
}

// Names and photos change rarely, and every directory page and chat needs them.
let cached: {
  list: ReturnType<typeof loadClerkStudents>;
  until: number;
} | null = null;
function clerkStudents() {
  if (cached && cached.until > Date.now()) return cached.list;
  const entry = { list: loadClerkStudents(), until: Date.now() + 60_000 };
  cached = entry;
  // Never remember a partial list: the next visit should try again.
  void entry.list.then(({ incomplete }) => {
    if (incomplete && cached === entry) cached = null;
  });
  return entry.list;
}

export interface RegisteredUser {
  roll: string;
  name: string;
  image: string | null;
  google: boolean;
  account: {
    id: string;
    approved: boolean;
    /** It was approved once, so it has marks and messages behind it. */
    used: boolean;
    /** The roll has marks from another account, which this one would open. */
    shared: boolean;
  } | null;
}

/** Whether this account, or another one of the same roll, has been used. */
const linked = (same: SQL) =>
  // Drizzle drops the table from a column here, and both tables have a roll.
  sql<boolean>`exists(select 1 from ${studentDataLinks} link where link.roll = ${rollAccounts}.roll and link.account_id ${same} 'roll:' || ${rollAccounts}.id)`;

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
        used: linked(sql`=`),
        shared: linked(sql`<>`),
      })
      .from(rollAccounts)
      .where(
        seriesCodes ? inArray(rollAccounts.seriesCode, seriesCodes) : undefined,
      )
      .orderBy(asc(rollAccounts.roll)),
    clerkStudents(),
  ]);
  const users = new Map<string, RegisteredUser>(
    accounts.map(({ id, roll, name, approvedBy, used, shared }) => [
      roll,
      {
        roll,
        name,
        image: null,
        google: false,
        account: { id, approved: !!approvedBy, used, shared },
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
  const [rows, { students, incomplete }] = await Promise.all([
    getScheduleDb()
      .select({ roll: rollAccounts.roll, name: rollAccounts.fullName })
      .from(rollAccounts)
      .where(isNotNull(rollAccounts.approvedBy)),
    clerkStudents(),
  ]);
  const people = new Map<
    string,
    { roll: string; name: string; image: string | null }
  >(rows.map((row) => [row.roll, { ...row, image: null }]));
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

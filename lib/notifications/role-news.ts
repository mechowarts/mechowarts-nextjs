import "server-only";
import { and, eq } from "drizzle-orm";
import { ROLE_LABELS } from "@/constants";
import type { getScheduleDb } from "@/db";
import { bellNews } from "@/db/schema";
import type { RoleAssignment } from "@/lib/schedule/types";

type Db = Pick<ReturnType<typeof getScheduleDb>, "insert" | "delete">;

const subject = ({ role, seriesCode }: RoleAssignment) =>
  `role:${role}:${seriesCode}`;

/** A new role is news as long as somebody has it. A lost one is written down. */
export async function tellRoleTaken(db: Db, held: RoleAssignment) {
  const label = ROLE_LABELS[held.role].toLowerCase();
  await db.insert(bellNews).values({
    roll: held.roll,
    subject: subject(held),
    title: `You are no longer ${label} of ${held.seriesCode} Series`,
    body: "The administrator took this role away. Ask them if you think it is a mistake.",
    href: "/dashboard/profile",
  });
}

/** They have the role again. */
export async function forgetRoleNews(db: Db, held: RoleAssignment) {
  await db
    .delete(bellNews)
    .where(
      and(eq(bellNews.roll, held.roll), eq(bellNews.subject, subject(held))),
    );
}

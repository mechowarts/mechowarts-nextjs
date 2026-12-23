import { it, expect, vi } from "vitest";
import { sql } from "drizzle-orm";
import { saveStudentProfile } from "./student-profile-actions";
import { addStaff } from "./staff-actions";
import {
  directoryRows,
  getProfileFieldRows,
  getStaffRows,
} from "./student-profile-data";
import { PROFILE_FIELD_KEYS, visibleDetails } from "./student-profile";
const state = vi.hoisted(() => ({
  db: null as unknown,
  pending: false,
  admin: false,
  reps: [] as string[],
}));
vi.mock("server-only", () => ({}));
vi.mock("@/db", () => ({ getScheduleDb: () => state.db }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/student-session", () => ({
  getStudentSession: async () => ({
    allowed: true,
    pendingApproval: state.pending,
    profile: { roll: "2308001" },
  }),
}));
vi.mock("@/lib/schedule/access", () => ({
  getScheduleAccess: async () => ({
    isAdmin: state.admin,
    repSeries: state.reps,
  }),
}));
vi.mock("@clerk/nextjs/server", () => ({ clerkClient: vi.fn() }));
it("blocks unapproved updates and unauthorized staff changes", async () => {
  state.pending = true;
  expect(await saveStudentProfile("", new FormData())).toContain("approved");
  state.pending = false;
  expect(await addStaff("", new FormData())).toContain("Only administrators");
});
it.runIf(process.env.PROFILE_DB_TEST)(
  "saves one profile, respects audience changes and allows staff management by CRs and admins",
  async () => {
    const { getScheduleDb } =
      await vi.importActual<typeof import("@/db")>("@/db");
    const rollback = new Error("rollback");
    await expect(
      getScheduleDb().transaction(async (tx) => {
        state.db = tx;
        await tx.execute(
          sql`create temporary table student_profile_fields (like public.student_profile_fields including all) on commit drop`,
        );
        await tx.execute(
          sql`create temporary table staff (like public.staff including all) on commit drop`,
        );
        const form = new FormData();
        const roll = "2308001";
        form.set("roll", roll);
        form.set("audience-profile", "series_and_juniors");
        for (const field of PROFILE_FIELD_KEYS) {
          form.set(field, "test");
          form.set(
            "audience-" + field,
            field === "school" ? "public" : "private",
          );
        }
        expect(await saveStudentProfile("", form)).toBe("Profile saved.");
        expect(await getProfileFieldRows(roll)).toHaveLength(
          PROFILE_FIELD_KEYS.length + 1,
        );
        expect(visibleDetails(await directoryRows(), "2408001", roll)).toEqual([
          { key: "school", label: "School", value: "test" },
        ]);
        expect(
          visibleDetails(await directoryRows(), "2208001", roll),
        ).toBeNull();
        form.set("audience-profile", "private");
        expect(await saveStudentProfile("", form)).toBe("Profile saved.");
        expect(
          visibleDetails(await directoryRows(), "2408001", roll),
        ).toBeNull();
        form.set("name", "Sample staff");
        state.reps = ["23"];
        expect(await addStaff("", form)).toBe("Staff member added.");
        state.reps = [];
        state.admin = true;
        expect(await addStaff("", form)).toBe("Staff member added.");
        expect(await getStaffRows()).toHaveLength(2);
        throw rollback;
      }),
    ).rejects.toBe(rollback);
  },
  30000,
);

import { it, expect, vi } from "vitest";
import { sql } from "drizzle-orm";
import { saveStudentProfile } from "./student-profile-actions";
import { studentProfileFields } from "@/db/schema";
import { directoryRows, getProfileFieldRows } from "./student-profile-data";
import { PROFILE_FIELD_KEYS, visibleDetails } from "./student-profile";
const state = vi.hoisted(() => ({
  db: null as unknown,
  pending: false,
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
vi.mock("@clerk/nextjs/server", () => ({ clerkClient: vi.fn() }));
it("blocks updates from an account that is not approved", async () => {
  state.pending = true;
  expect(await saveStudentProfile("", new FormData())).toContain("approved");
  state.pending = false;
});
it.runIf(process.env.PROFILE_DB_TEST)(
  "saves one profile and respects audience changes",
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
        const form = new FormData();
        const roll = "2308001";
        form.set("roll", roll);
        form.set("audience-profile", "series_and_juniors");
        for (const field of PROFILE_FIELD_KEYS) {
          form.set(field, "");
          form.set(
            "audience-" + field,
            field === "school" ? "public" : "private",
          );
        }
        form.set("school", "test");
        // Saved before the checks, so it may stay.
        await tx.insert(studentProfileFields).values({
          roll,
          fieldKey: "bloodGroup",
          value: "purple",
          visibility: "private",
        });
        form.set("bloodGroup", "purple");
        form.set("whatsapp", "abc");
        expect(await saveStudentProfile("", form)).toContain("phone number");
        form.set("whatsapp", "০১৭১২৩৪৫৬৭৮");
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
        throw rollback;
      }),
    ).rejects.toBe(rollback);
  },
  30000,
);

import { beforeEach, expect, it, vi } from "vitest";
import {
  setStudyProgressAction,
  setTopicStudyAction,
} from "@/lib/schedule/actions";
import { splitSyllabus } from "@/lib/schedule/syllabus";

const mocks = vi.hoisted(() => ({
  steps: [] as string[],
  later: [] as (() => unknown)[],
  course: { courseId: "a", keys: [] as string[], syllabus: "Motion: speed" },
}));
vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({
  after: (task: () => unknown) => {
    mocks.steps.push("after");
    mocks.later.push(task);
  },
}));
vi.mock("./data", () => ({
  awardBadges: async (roll: string) => mocks.steps.push("badges " + roll),
}));
vi.mock("@/lib/schedule/access", () => ({
  getScheduleAccess: async () => ({
    studentId: "student:2408001",
    ownSeries: "24",
  }),
}));
vi.mock("@/lib/student-directory", () => ({}));
vi.mock("@/lib/notifications/events", () => ({}));
// Every query gives the course, whatever is chained onto it.
vi.mock("@/db", () => {
  const chain: object = new Proxy(
    {},
    {
      get: (_, name) =>
        name === "then"
          ? (done: (rows: unknown[]) => void) => done([mocks.course])
          : () => chain,
    },
  );
  return {
    getScheduleDb: () => ({
      transaction: async (run: (tx: object) => Promise<void>) => {
        await run(chain);
        mocks.steps.push("saved");
      },
    }),
  };
});

const [{ topics }] = splitSyllabus(mocks.course.syllabus);
const study = (
  status: "Learned" | "Studying" | null,
  topicKey = topics[0].key,
) => setTopicStudyAction({ courseId: "a", topicKey, status });
beforeEach(() => {
  mocks.steps.length = mocks.later.length = 0;
  mocks.course.keys = [topics[0].key];
});

it("looks for badges once a topic is saved, and nobody waits for it", async () => {
  expect(await study("Learned")).toMatchObject({ ok: true });
  expect(mocks.steps).toEqual(["saved", "after"]);
  await mocks.later[0]();
  expect(mocks.steps).toContain("badges 2408001");
});

it("looks for them after a slide too", async () => {
  await setStudyProgressAction({ slideId: "s", status: "Done" });
  expect(mocks.steps).toEqual(["saved", "after"]);
});

it("does not look when nothing was learned", async () => {
  await study("Studying");
  await study(null);
  await setStudyProgressAction({ slideId: "s", status: "In progress" });
  expect(mocks.steps).toEqual(["saved", "saved", "saved"]);
  expect(await study("Learned", "gone")).toMatchObject({ ok: false });
  expect(mocks.steps).not.toContain("after");
});

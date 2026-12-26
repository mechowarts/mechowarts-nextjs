import { beforeEach, expect, it, vi } from "vitest";
import {
  assignRoleAction,
  changeCourseBookAction,
  deleteLectureSlideAction,
  publishSectionAction,
  removeRoleAction,
  saveLectureSlideAction,
  saveWeeklyMeetingAction,
  setSlideCoverageAction,
  updateCourseAction,
  updateTopicsAction,
} from "./actions";

const state = vi.hoisted(() => ({
  access: {} as Record<string, unknown>,
  series: [{ code: "24" }],
  values: vi.fn(),
  remove: vi.fn(),
  transaction: vi.fn(),
  approved: vi.fn(),
  google: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/notifications/events", () => ({
  notifySchedulePublished: vi.fn(),
}));
vi.mock("@/lib/student-directory", () => ({
  approvedRoll: state.approved,
  verifiedClerkStudent: state.google,
}));
vi.mock("./access", () => ({
  getScheduleAccess: async () => state.access,
  canEditContent: (
    access: { isAdmin: boolean; contentSeries: string[] },
    code: string,
  ) => access.isAdmin || access.contentSeries.includes(code),
}));
vi.mock("@/db", () => ({
  getScheduleDb: () => ({
    select: () => ({
      from: () => ({ where: () => ({ limit: async () => state.series }) }),
    }),
    insert: () => ({ values: state.values }),
    delete: () => ({ where: state.remove }),
    transaction: state.transaction,
  }),
}));

const input = { roll: "2408005", seriesCode: "24", role: "cm" as const };
beforeEach(() => {
  vi.clearAllMocks();
  state.series = [{ code: "24" }];
  state.values.mockReturnValue({ onConflictDoNothing: async () => {} });
  state.approved.mockResolvedValue(null);
  state.google.mockResolvedValue(undefined);
  state.access = {
    userId: "admin",
    isAdmin: true,
    editableSeries: ["24"],
    contentSeries: ["24"],
  };
});

it("assigns a role to an approved roll login or a Google student", async () => {
  state.approved.mockResolvedValueOnce("roll:1");
  expect(await assignRoleAction({ ...input, roll: " 2408005 " })).toMatchObject(
    { ok: true },
  );
  expect(state.values).toHaveBeenCalledWith({ ...input, assignedBy: "admin" });
  expect(state.google).not.toHaveBeenCalled();

  state.google.mockResolvedValueOnce({ roll: input.roll });
  expect(await assignRoleAction({ ...input, role: "cr" })).toMatchObject({
    ok: true,
  });
  expect(state.values).toHaveBeenCalledTimes(2);
  // What the bell said about losing it is not true any more.
  expect(state.remove).toHaveBeenCalledTimes(2);
});

it("refuses unregistered rolls, unknown series and malformed input", async () => {
  expect((await assignRoleAction(input)).error).toMatch(/No approved student/);
  state.google.mockRejectedValueOnce(new Error("offline"));
  expect((await assignRoleAction(input)).error).toMatch(/try again/);
  state.series = [];
  expect((await assignRoleAction(input)).error).toMatch(/does not exist/);
  for (const change of [
    { roll: "2407005" },
    { seriesCode: "2" },
    { role: "admin" as "cr" },
  ])
    expect((await assignRoleAction({ ...input, ...change })).ok).toBe(false);
  expect(state.values).not.toHaveBeenCalled();
});

it("lets only the administrator assign or remove roles", async () => {
  const values = vi.fn();
  let removed = [{ roll: input.roll }];
  const remove = vi.fn(() => ({ returning: async () => removed }));
  const tx = {
    delete: () => ({ where: remove }),
    insert: () => ({ values }),
  };
  state.transaction.mockImplementation((run) => run(tx));
  expect(await removeRoleAction(input)).toMatchObject({ ok: true });
  expect(values).toHaveBeenCalledWith(
    expect.objectContaining({
      roll: input.roll,
      subject: "role:cm:24",
      title: "You are no longer content manager of 24 Series",
    }),
  );
  // Somebody who did not have it any more hears nothing.
  removed = [];
  expect(await removeRoleAction(input)).toMatchObject({ ok: true });
  expect(values).toHaveBeenCalledTimes(1);
  state.transaction.mockReset();
  state.access.isAdmin = false;
  for (const action of [assignRoleAction, removeRoleAction])
    expect((await action(input)).error).toMatch(/Only the schedule admin/);
  expect(state.values).not.toHaveBeenCalled();
  expect(remove).toHaveBeenCalledTimes(2);
});

it("limits content managers to slides, books and topics in their series", async () => {
  Object.assign(state.access, { isAdmin: false, editableSeries: [] });
  const target = {
    seriesCode: "24",
    semesterId: "semester",
    courseId: "course",
    expectedVersion: 1,
  };
  const content = (seriesCode: string) => [
    changeCourseBookAction({ ...target, seriesCode, remove: true, id: "b" }),
    saveLectureSlideAction({
      ...target,
      seriesCode,
      teacherAssignmentId: "t",
      title: "Week 1",
      driveUrl: "https://drive.google.com/file/d/1QEgOgQwAcAjjdEn4H33/view",
    }),
    setSlideCoverageAction({
      ...target,
      seriesCode,
      slideId: "s",
      taught: [],
      planned: [],
      taughtWithoutTopics: false,
    }),
    deleteLectureSlideAction({ ...target, seriesCode, id: "s" }),
    updateTopicsAction({
      ...target,
      seriesCode,
      keys: ["a"],
      status: "Taught",
    }),
  ];
  for (const result of await Promise.all(content("24")))
    expect(result.ok).toBe(true);
  expect(state.transaction).toHaveBeenCalledTimes(5);

  const denied = await Promise.all([
    ...content("23"),
    updateCourseAction({
      ...target,
      code: "MTE 2201",
      title: "Controls",
      type: "theory",
      credits: "3",
      contact: "",
      syllabus: "",
    }),
    publishSectionAction({
      ...target,
      section: "routine",
    } as Parameters<typeof publishSectionAction>[0]),
    saveWeeklyMeetingAction({ ...target } as Parameters<
      typeof saveWeeklyMeetingAction
    >[0]),
  ]);
  for (const result of denied)
    expect(result.error).toMatch(/for your assigned series/);
  expect(state.transaction).toHaveBeenCalledTimes(5);
});

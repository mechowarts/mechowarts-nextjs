import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();
  return { ...actual, cache: <T>(fn: T) => fn };
});
vi.mock("@/lib/student-session", () => ({
  STUDENT_EMAIL_REGEX: /^\d{2}08\d{3}@student\.ruet\.ac\.bd$/i,
}));
vi.mock("@clerk/nextjs/server", () => ({ currentUser: async () => null }));
vi.mock("@/db", () => ({ getScheduleDb: () => ({}) }));
vi.mock("@/db/schema", () => ({}));

const { defaultWeekStart, isArchived, isReadOnly, pickSemester } =
  await import("./page-data");
import type { SemesterData, SemesterOption } from "./types";

function option(overrides: Partial<SemesterOption>): SemesterOption {
  return {
    id: "sem-1",
    seriesCode: "24",
    level: "2",
    academicSession: "2025-2026",
    firstTeachingDate: "2026-12-12",
    targetTeachingWeeks: 13,
    state: "active",
    routinePublishedAt: null,
    testsPublishedAt: null,
    finalsPublishedAt: null,
    version: 1,
    ...overrides,
  };
}

afterEach(() => {
  vi.useRealTimers();
});

describe("pickSemester (AC-6)", () => {
  const active = option({ id: "active" });
  const draft = option({ id: "draft", state: "draft" });
  const archived = option({ id: "archived", state: "archived" });

  it("returns null when the series has no semester", () => {
    expect(pickSemester([], undefined)).toBeNull();
  });

  it("opens on the active semester by default", () => {
    expect(pickSemester([archived, active, draft], undefined)?.id).toBe(
      "active",
    );
  });

  it("honours a requested semester that the account can see", () => {
    expect(pickSemester([archived, active], "archived")?.id).toBe("archived");
  });

  it("ignores a requested semester that is not available", () => {
    expect(pickSemester([active], "someone-elses")?.id).toBe("active");
  });

  it("falls back to the first option when nothing is active", () => {
    expect(pickSemester([archived, draft], undefined)?.id).toBe("archived");
  });
});

describe("defaultWeekStart (AC-2)", () => {
  it("uses the requested week when it is a real date", () => {
    expect(defaultWeekStart(null, "2026-12-22")).toBe("2026-12-19");
  });

  it("ignores an invalid week and falls back to today in Dhaka", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-15T06:00:00.000Z"));
    expect(defaultWeekStart(null, "not-a-date")).toBe("2026-12-12");
  });

  it("starts on the first teaching week when the semester has not begun", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-20T06:00:00.000Z"));
    const data = {
      semester: option({ firstTeachingDate: "2026-12-12" }),
    } as SemesterData;
    expect(defaultWeekStart(data)).toBe("2026-12-12");
  });

  it("opens a semester that is over at its last classes", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-08-01T06:00:00.000Z"));
    const data = {
      semester: option({ state: "archived" }),
      weeklyMeetings: [],
    } as unknown as SemesterData;
    expect(defaultWeekStart(data)).toBe("2027-03-06");
  });
});

describe("isArchived and isReadOnly (AC-6, AC-8)", () => {
  const context = {
    access: {
      userId: "user_1",
      studentId: "student:2408020",
      email: "2408020@student.ruet.ac.bd",
      isAdmin: false,
      ownSeries: "24",
      ownSeriesConfigured: true,
      series: [{ code: "24", label: "24 Series" }],
      repSeries: [],
      editableSeries: [],
      contentSeries: [],
      configuredSeriesCodes: ["24"],
    },
    canEdit: false,
    readsAll: false,
    seriesOptions: [{ code: "24", label: "24 Series" }],
    selectedSeries: "24",
    selectedSeriesLabel: "24 Series",
    semesterOptions: [option({ state: "archived" })],
    selectedSemester: option({ state: "archived" }),
    data: { semester: option({ state: "archived" }) } as SemesterData,
  };

  it("flags an archived semester as archived and read only", () => {
    expect(isArchived(context)).toBe(true);
    expect(isReadOnly(context)).toBe(true);
  });

  it("keeps an active semester editable for an editor", () => {
    const active = {
      ...context,
      canEdit: true,
      data: { semester: option({ state: "active" }) } as SemesterData,
    };
    expect(isArchived(active)).toBe(false);
    expect(isReadOnly(active)).toBe(false);
  });

  it("keeps an active semester read only for a student", () => {
    const student = {
      ...context,
      canEdit: false,
      data: { semester: option({ state: "active" }) } as SemesterData,
    };
    expect(isReadOnly(student)).toBe(true);
  });
});

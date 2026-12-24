// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import TopicTracker from "./topic-tracker";
import { updateTopicsAction } from "@/lib/schedule/actions";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/lib/schedule/actions", () => ({ updateTopicsAction: vi.fn() }));
afterEach(cleanup);

const tracker = (expectedVersion: number, status?: string) => (
  <TopicTracker
    chapters={[{ title: "Sensors", topics: [{ key: "a", text: "Motion" }] }]}
    teachers={[]}
    progress={status ? [{ topicKey: "a", teacherId: null, status }] : []}
    editor={{
      seriesCode: "24",
      semesterId: "s",
      courseId: "c",
      expectedVersion,
    }}
  />
);
const picker = () => screen.getByLabelText<HTMLSelectElement>("Set progress");
const shown = (status: string) =>
  screen.queryAllByText(status, { selector: "span" }).length === 1;

it("shows a change at once and waits for the version the next save needs", async () => {
  const user = userEvent.setup();
  vi.mocked(updateTopicsAction).mockResolvedValue({ ok: true });
  const { rerender } = render(tracker(1));
  await user.selectOptions(picker(), "Taught");
  expect(shown("Taught")).toBe(true);
  expect(picker().disabled).toBe(true);

  rerender(tracker(2, "Taught"));
  expect(shown("Taught")).toBe(true);
  expect(picker().disabled).toBe(false);
  expect(screen.getByRole("status").textContent).toBe("Saved");
});

it("restores the old progress when saving fails", async () => {
  const user = userEvent.setup();
  vi.mocked(updateTopicsAction).mockResolvedValue({
    ok: false,
    error: "Reload to see the latest syllabus.",
  });
  render(tracker(1));
  await user.selectOptions(picker(), "Taught");
  expect(shown("Planned")).toBe(true);
  expect(picker().disabled).toBe(false);
  expect(screen.getByText(/Reload to see/)).toBeTruthy();
});

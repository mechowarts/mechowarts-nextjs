// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import TopicTracker from "./topic-tracker";
import { choose } from "@/test/choose";
import { updateTopicsAction } from "@/lib/schedule/actions";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/lib/schedule/actions", () => ({ updateTopicsAction: vi.fn() }));
afterEach(cleanup);

const tracker = (status?: string) => (
  <TopicTracker
    chapters={[{ title: "Sensors", topics: [{ key: "a", text: "Motion" }] }]}
    teachers={[]}
    progress={status ? [{ topicKey: "a", teacherId: null, status }] : []}
    editor={{ seriesCode: "24", semesterId: "s", courseId: "c" }}
  />
);
const picker = () => screen.getByLabelText<HTMLButtonElement>("Set progress");
const shown = (status: string) =>
  screen.queryAllByText(status, { selector: "span" }).length === 1;
const tick = () => fireEvent.click(screen.getByLabelText("Motion"));

it("changes nothing until a topic is ticked", async () => {
  render(tracker("Taught"));
  expect(picker().disabled).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Select all" }));
  expect(picker().disabled).toBe(false);
  fireEvent.click(screen.getByRole("button", { name: /1 selected/ }));
  expect(picker().disabled).toBe(true);
  expect(updateTopicsAction).not.toHaveBeenCalled();
});

it("shows a change at once and waits until the page has it", async () => {
  vi.mocked(updateTopicsAction).mockResolvedValue({ ok: true });
  const { rerender } = render(tracker());
  tick();
  await choose(picker(), "Taught");
  expect(shown("Taught")).toBe(true);
  expect(picker().disabled).toBe(true);

  rerender(tracker("Taught"));
  expect(shown("Taught")).toBe(true);
  expect(picker().disabled).toBe(false);
  expect(screen.getByRole("status").textContent).toBe("Saved");
});

it("restores the old progress when saving fails", async () => {
  vi.mocked(updateTopicsAction).mockResolvedValue({
    ok: false,
    error: "Reload to see the latest syllabus.",
  });
  render(tracker());
  tick();
  await choose(picker(), "Taught");
  expect(shown("Planned")).toBe(true);
  expect(picker().disabled).toBe(false);
  expect(screen.getByText(/Reload to see/)).toBeTruthy();
});

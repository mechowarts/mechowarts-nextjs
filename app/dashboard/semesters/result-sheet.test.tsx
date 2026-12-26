// @vitest-environment jsdom
import { act, cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import ResultSheet from "./result-sheet";

const { saveResult } = vi.hoisted(() => ({ saveResult: vi.fn() }));
vi.mock("@/lib/results/actions", () => ({ saveResult }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
  Element.prototype.hasPointerCapture = () => false;
});
afterEach(() => {
  cleanup();
  saveResult.mockReset();
});

const course = (code: string, elective = false) => ({
  code,
  level: "4-1",
  title: "Course " + code,
  credits: 3,
  elective,
});
const grade = (code: string) =>
  screen.getByRole("combobox", { name: "Grade in Course " + code });
const choose = async (box: HTMLElement, name: string) => {
  const user = userEvent.setup();
  box.focus();
  await user.keyboard("{Enter}");
  await user.click(
    within(await screen.findByRole("listbox")).getByRole("option", { name }),
  );
};
const save = () =>
  act(async () => screen.getByRole("button", { name: "Save results" }).click());

it("goes to the grade that is missing, and is quiet once it is there", async () => {
  saveResult.mockResolvedValue({ ok: true, data: { earned: 0 } });
  const saved = { A: "A", C: "B" };
  render(
    <ResultSheet
      level="4-1"
      courses={["A", "B", "C"].map((code) => course(code))}
      saved={saved}
    />,
  );
  await userEvent.click(screen.getByRole("button", { name: /Change results/ }));
  expect(screen.queryByText("Choose its grade")).toBeNull();
  await save();
  expect(saveResult).not.toHaveBeenCalled();
  expect(document.activeElement).toBe(grade("B"));
  expect(screen.getAllByText("Choose its grade")).toHaveLength(1);
  await choose(grade("B"), "A+");
  expect(screen.queryByText("Choose its grade")).toBeNull();
  await save();
  expect(saveResult).toHaveBeenCalledWith({
    level: "4-1",
    grades: { ...saved, B: "A+" },
  });
});

it("says in the list what it paid", async () => {
  saveResult.mockResolvedValue({ ok: true, data: { earned: 2540 } });
  render(
    <ResultSheet level="4-1" courses={[course("A")]} saved={{ A: "A" }} />,
  );
  await userEvent.click(screen.getByRole("button", { name: /Change results/ }));
  await save();
  expect(await screen.findByText(/You earned 2,540 XP/)).toBeTruthy();
});

it("asks for the optional course too", async () => {
  render(
    <ResultSheet
      level="4-1"
      courses={[course("A"), course("X", true), course("Y", true)]}
      saved={{ A: "A" }}
    />,
  );
  await userEvent.click(screen.getByRole("button", { name: /Change results/ }));
  await save();
  const optional = screen.getByRole("combobox", { name: /Optional course/ });
  expect(document.activeElement).toBe(optional);
  expect(screen.getByText("Choose the one you took")).toBeTruthy();
  await choose(optional, "Course Y");
  await save();
  expect(document.activeElement).toBe(grade("Y"));
  expect(saveResult).not.toHaveBeenCalled();
});

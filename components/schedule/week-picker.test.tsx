// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { beforeEach, afterEach, expect, it, vi } from "vitest";
import WeekPicker, { WeekOptions } from "./week-picker";
import RoutineGrid from "./routine-grid";

const push = vi.fn();
vi.mock("@/lib/schedule/attendance-action", () => ({
  recordAttendance: vi.fn(),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
const weeks = [
  { week: "2026-12-12", label: "Week 1" },
  { week: "2026-12-19", label: "Vacation" },
];
const options = { weeks, series: "24", semester: "term" };
beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  push.mockClear();
  history.replaceState(null, "", "/");
});
it("jumps to a vacation week while keeping calendar filters", async () => {
  history.replaceState(
    null,
    "",
    "/dashboard/schedule/class-routine?view=month&group=first&course=abc&weekends=1",
  );
  const user = userEvent.setup();
  render(
    <WeekOptions value={options}>
      <RoutineGrid
        view="month"
        weeks={weeks}
        weekStart={weeks[0].week}
        entries={[]}
      />
    </WeekOptions>,
  );
  await user.click(screen.getByRole("button", { name: /Week 1, jump/ }));
  expect(screen.getByRole("button", { name: /Week 1/, current: "date" })).toBe(
    document.activeElement,
  );
  await user.click(screen.getByRole("button", { name: /Vacation.*19/ }));
  expect(push).toHaveBeenCalledWith(
    "/dashboard/schedule/class-routine?view=week&group=first&course=abc&weekends=1&series=24&semester=term&week=2026-12-19",
  );
  expect(screen.queryByRole("dialog")).toBeNull();
});
it("opens the Saturday week containing an arbitrary date", async () => {
  const user = userEvent.setup();
  render(
    <WeekOptions value={options}>
      <WeekPicker {...weeks[0]} />
    </WeekOptions>,
  );
  await user.click(screen.getByRole("button"));
  fireEvent.change(screen.getByLabelText("Date in week"), {
    target: { value: "2027-01-04" },
  });
  await user.click(screen.getByRole("button", { name: "Go to week" }));
  expect(push).toHaveBeenCalledWith(expect.stringContaining("week=2027-01-02"));
});
it("keeps scrollbar offsets aligned with resized sticky headings", () => {
  let resize = () => {};
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        resize = callback;
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  render(<RoutineGrid weekStart={weeks[0].week} entries={[]} />);
  const corner = screen.getByText("Period");
  Object.defineProperties(corner, {
    offsetWidth: { value: 88 },
    offsetHeight: { value: 64 },
  });
  resize();
  const viewport = corner.closest<HTMLElement>(".calendar-scroll")!;
  expect(viewport.style.getPropertyValue("--calendar-axis")).toBe("88px");
  expect(viewport.style.getPropertyValue("--calendar-header")).toBe("64px");
});

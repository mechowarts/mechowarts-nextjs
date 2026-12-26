// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import Agenda from "./agenda";
import { utcMilliseconds } from "@/lib/schedule/dates";

const refresh = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
const today = "2026-12-24";
const at = (time: string) => utcMilliseconds(today, time);
const item = (id: string, time: string, end: string) => ({
  id,
  code: id,
  title: id + " title",
  kind: "Class",
  time,
  end,
  room: "",
  teachers: [],
});
function agenda(
  serverNow: number,
  until = utcMilliseconds("2026-12-25", "00:00"),
) {
  return render(
    <Agenda
      today={today}
      items={[item("ME 1", "09:00", "10:00"), item("ME 2", "11:00", "12:00")]}
      next={{ date: "2026-12-26", items: [item("ME 3", "08:00", "08:50")] }}
      serverNow={serverNow}
      until={until}
      calendar="/calendar?week="
      empty="Nothing today."
    />,
  );
}
beforeEach(() => {
  vi.useFakeTimers();
  refresh.mockClear();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it("marks what is on now and what comes next, and moves on with the clock", () => {
  vi.setSystemTime(at("09:30"));
  agenda(at("09:30"));
  const text = () => screen.getAllByRole("link").map((e) => e.textContent);
  expect(text()[0]).toContain("Now");
  expect(text()[1]).toContain("In 1 h 30 min");
  expect(screen.queryByText("ME 3 title")).toBeNull();

  act(() => void vi.advanceTimersByTime(60 * 60_000));
  expect(text()[0]).toContain("Done");
  expect(text()[1]).toContain("In 30 min");
});

it("shows the next teaching day once today is over", () => {
  vi.setSystemTime(at("12:00"));
  agenda(at("12:00"));
  expect(screen.getByRole("heading").textContent).toContain("in 2 days");
  expect(screen.getByRole("link", { name: /ME 3/ }).getAttribute("href")).toBe(
    "/calendar?week=2026-12-26&view=day",
  );
});

it("opens an evening event on its own page, next to the classes of tomorrow", () => {
  vi.setSystemTime(at("12:00"));
  render(
    <Agenda
      today={today}
      items={[
        item("ME 1", "09:00", "10:00"),
        { ...item("Online", "20:00", "22:00"), href: "/championship" },
      ]}
      next={{ date: "2026-12-26", items: [item("ME 3", "08:00", "08:50")] }}
      serverNow={at("12:00")}
      until={utcMilliseconds("2026-12-25", "00:00")}
      calendar="/calendar?week="
      empty="Nothing today."
    />,
  );
  const links = screen.getAllByRole("link");
  expect(links.map((link) => link.getAttribute("href"))).toEqual([
    "/calendar?week=2026-12-24&view=day",
    "/championship",
    "/calendar?week=2026-12-26&view=day",
  ]);
});

it("reloads a page left open overnight", () => {
  vi.setSystemTime(at("23:59"));
  agenda(at("23:59"));
  expect(refresh).not.toHaveBeenCalled();
  act(() => void vi.advanceTimersByTime(2 * 60_000));
  expect(refresh).toHaveBeenCalledTimes(1);
});

it("refreshes once when the message at the top goes out of date", () => {
  vi.setSystemTime(at("08:59"));
  agenda(at("08:59"), at("09:00"));
  expect(refresh).not.toHaveBeenCalled();
  act(() => void vi.advanceTimersByTime(10 * 60_000));
  expect(refresh).toHaveBeenCalledTimes(1);
});

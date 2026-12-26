// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { badges, type BadgeId } from "@/lib/badges/list";
import Badges from "./badges";

afterEach(cleanup);
const show = (dates: Partial<Record<BadgeId, string>> = {}) =>
  render(
    <Badges
      badges={badges.map((badge) => {
        const date = dates[badge.id];
        return { ...badge, earnedAt: date ? new Date(date) : null };
      })}
    />,
  );

it("counts the badges and gives earned ones their day in Dhaka", () => {
  show({ "first-fit": "2026-12-25T19:00:00Z", titanium: "2026-05-02T06:00Z" });
  const section = screen.getByRole("region", { name: "Badges" });
  expect(within(section).getByText("2 of 12")).toBeTruthy();
  const items = within(section).getAllByRole("listitem");
  expect(items).toHaveLength(12);
  expect(items[0].textContent).toBe("First fitEarned on 26 Dec 2026");
  expect(screen.getByText("2 May 2026")).toBeTruthy();
});

it("says what to do for each one still to earn", () => {
  show();
  expect(screen.getByText("0 of 12")).toBeTruthy();
  for (const { name, todo } of badges)
    expect(screen.getByText(name).closest("li")?.textContent).toBe(name + todo);
});

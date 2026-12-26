// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { cloneElement } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import Directory from "./directory";

const params = vi.hoisted(() => ({ value: "" }));
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(params.value),
}));
const member = (id: string, name: string, keyword: string) => ({
  id,
  name,
  keywords: [id, keyword, null],
  card: <p>{name}</p>,
});
const directory = (
  <Directory
    label="students"
    placeholder="Name"
    groups={[
      {
        title: "24 Series",
        members: [
          member("2408031", "Anika", "O+"),
          member("2408002", "Rafid", "B+"),
        ],
      },
      { title: "23 Series", members: [member("2308001", "Zubayer", "B+")] },
    ]}
  />
);
const names = () =>
  screen.queryAllByRole("listitem").map((row) => row.textContent);
const search = (value: string) =>
  fireEvent.change(screen.getByRole("searchbox"), { target: { value } });
beforeEach(() => {
  params.value = "";
  window.history.replaceState(null, "", "/dashboard/family/students");
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it("filters while typing, by name or any shared detail", () => {
  render(directory);
  expect(names()).toEqual(["Anika", "Rafid", "Zubayer"]);
  search("b+");
  expect(names()).toEqual(["Rafid", "Zubayer"]);
  expect(screen.getByRole("status").textContent).toBe("2 matches");
  search("b+ zub");
  expect(names()).toEqual(["Zubayer"]);
  expect(screen.queryByRole("region", { name: "24 Series" })).toBeNull();
  search("nobody");
  expect(names()).toEqual([]);
  expect(screen.getByRole("status").textContent).toContain("No matches");
  fireEvent.click(screen.getByRole("button", { name: "Clear" }));
  expect(names()).toHaveLength(3);
});

it("can say why someone may be missing", () => {
  render(cloneElement(directory, { missing: "Look in Chat." }));
  search("nobody");
  expect(screen.getByRole("status").textContent).toBe(
    "No matches for “nobody”. Look in Chat.",
  );
});

it("shows one group at a time when asked", () => {
  render(directory);
  fireEvent.click(screen.getByRole("button", { name: /Filter and sort/ }));
  fireEvent.click(screen.getByRole("button", { name: /23 Series/ }));
  expect(names()).toEqual(["Zubayer"]);
  search("anika");
  expect(names()).toEqual([]);
  fireEvent.click(screen.getByRole("button", { name: "Clear" }));
  expect(names()).toHaveLength(3);
});

it("folds the search into one button and clears it when closed", () => {
  render(directory);
  const form = screen.getByRole("search");
  expect(form.className).toContain("max-lg:hidden");
  fireEvent.click(screen.getByRole("button", { name: "Search students" }));
  expect(form.className).not.toContain("max-lg:hidden");
  expect(document.activeElement).toBe(screen.getByRole("searchbox"));
  search("anika");
  expect(names()).toEqual(["Anika"]);
  fireEvent.click(screen.getByRole("button", { name: "Close search" }));
  expect(names()).toHaveLength(3);
  expect(form.className).toContain("max-lg:hidden");
});

it("opens a shared search and keeps the address up to date", () => {
  vi.useFakeTimers();
  params.value = "q=rafid";
  render(directory);
  expect(names()).toEqual(["Rafid"]);
  search("anika");
  act(() => void vi.advanceTimersByTime(400));
  expect(window.location.search).toBe("?q=anika");
  search("");
  act(() => void vi.advanceTimersByTime(400));
  expect(window.location.search).toBe("");
});

// @vitest-environment jsdom
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import Choice from "./choice";

beforeAll(() => {
  HTMLElement.prototype.scrollIntoView = vi.fn();
});
afterEach(cleanup);
const options = [
  ["", "All series"],
  ["24", "24 Series"],
] as const;

it("submits the picked value and can go back to everything", async () => {
  const user = userEvent.setup();
  const changed = vi.fn();
  const { container } = render(
    <form>
      <Choice
        label="Series"
        name="series"
        options={[...options]}
        onChange={changed}
      />
    </form>,
  );
  const sent = () => new FormData(container.querySelector("form")!);
  const box = screen.getByRole("combobox", { name: "Series" });
  expect(box.textContent).toContain("All series");
  expect(sent().get("series")).toBe("");
  await user.click(box);
  await user.click(screen.getByRole("option", { name: "24 Series" }));
  expect(changed).toHaveBeenLastCalledWith("24");
  expect(sent().getAll("series")).toEqual(["24"]);
  await user.click(box);
  await user.click(screen.getByRole("option", { name: "All series" }));
  expect(changed).toHaveBeenLastCalledWith("");
  expect(sent().get("series")).toBe("");
});

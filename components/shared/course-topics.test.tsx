// @vitest-environment jsdom
import { useState } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { TickList } from "./course-topics";

afterEach(cleanup);

const topics = [
  "Fourier series",
  "Fourier transform",
  "Laplace transform",
  "Convolution",
  "Sampling",
  "Impulse response",
  "Stability",
];
const submit = vi.fn((event: React.FormEvent) => event.preventDefault());
function List({ options = topics }) {
  const [chosen, setChosen] = useState<string[]>([]);
  return (
    <form onSubmit={submit}>
      <TickList
        legend="Topics."
        search="Search topics"
        options={options.map((topic) => ({ value: topic, label: topic }))}
        chosen={chosen}
        onChange={setChosen}
      />
      <button>Save</button>
    </form>
  );
}
const shown = () =>
  screen
    .queryAllByRole("checkbox")
    .map((box) => box.closest("label")!.textContent);

it("finds topics by any words, and keeps what was already chosen", async () => {
  const user = userEvent.setup();
  render(<List />);
  await user.click(screen.getByLabelText("Convolution"));
  const search = screen.getByRole("searchbox", { name: "Search topics" });
  await user.type(search, "TRANS four{Enter}");
  expect(submit).not.toHaveBeenCalled();
  expect(shown()).toEqual(["Fourier transform"]);
  await user.click(screen.getByLabelText("Fourier transform"));
  expect(screen.getByText("2 chosen")).toBeTruthy();
  await user.clear(search);
  expect(shown()).toHaveLength(7);
  expect(screen.getByLabelText<HTMLInputElement>("Convolution").checked).toBe(
    true,
  );
  await user.type(search, "cooking");
  expect(screen.getByText("Nothing matches “cooking”.")).toBeTruthy();
});

it("leaves the search out of a short list", () => {
  render(<List options={topics.slice(0, 3)} />);
  expect(screen.queryByRole("searchbox")).toBeNull();
});

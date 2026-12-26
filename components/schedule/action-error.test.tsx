// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import ActionError from "./action-error";

const refresh = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
afterEach(cleanup);

it("says only what went wrong", () => {
  render(<ActionError error={{ message: "Write a number." }} />);
  expect(screen.getByRole("alert").textContent).toBe("Write a number.");
});

it("loads the latest version without leaving the page", async () => {
  const user = userEvent.setup();
  const error = { message: "Somebody changed this meanwhile.", stale: true };
  const { rerender } = render(<ActionError error={error} />);
  await user.click(screen.getByRole("button", { name: "Load the latest" }));
  expect(refresh).toHaveBeenCalledOnce();
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.getByRole("alert").textContent).toContain("is loaded");

  // It happened again.
  rerender(<ActionError error={{ ...error }} />);
  expect(screen.getByRole("button", { name: "Load the latest" })).toBeTruthy();
});

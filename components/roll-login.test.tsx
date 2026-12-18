// @vitest-environment jsdom
import { it, expect, vi, afterEach } from "vitest";
import { render, cleanup, screen, fireEvent } from "@testing-library/react";
import LoginForm from "./roll-login";
const sso = vi.hoisted(() => vi.fn().mockResolvedValue({}));
vi.mock("@clerk/nextjs", () => ({ useSignIn: () => ({ signIn: { sso } }) }));
vi.mock("@/lib/roll-actions", () => ({ rollLogin: vi.fn() }));
afterEach(cleanup);
it("accepts a pasted roll, validates the department and retains the roll on back", () => {
  render(<LoginForm rejected={false} />);
  const input = screen.getByLabelText("Roll Number");
  fireEvent.change(input, { target: { value: "2407001" } });
  fireEvent.click(screen.getByText("Continue"));
  expect(screen.getByRole("alert")).toBeTruthy();
  fireEvent.change(input, { target: { value: "24-08-001" } });
  fireEvent.click(screen.getByText("Continue"));
  expect(screen.getByLabelText("Password")).toBeTruthy();
  fireEvent.click(screen.getByText(/First time/));
  expect(screen.getByLabelText("Full name")).toBeTruthy();
  fireEvent.click(screen.getByText("Go back"));
  expect(screen.getByDisplayValue("2408001")).toBeTruthy();
});
it("starts Google sign-in without a roll number", () => {
  render(<LoginForm rejected={false} />);
  fireEvent.click(screen.getByText("Continue with Google"));
  expect(sso).toHaveBeenCalledWith({
    strategy: "oauth_google",
    redirectCallbackUrl: "/sso-callback",
    redirectUrl: "/dashboard",
  });
});

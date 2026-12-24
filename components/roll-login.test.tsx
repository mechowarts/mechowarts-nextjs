// @vitest-environment jsdom
import { it, expect, vi, afterEach } from "vitest";
import {
  act,
  render,
  cleanup,
  screen,
  fireEvent,
} from "@testing-library/react";
import { getRollGreeting } from "@/lib/roll-actions";
import LoginForm from "./roll-login";
const sso = vi.hoisted(() => vi.fn().mockResolvedValue({}));
vi.mock("@clerk/nextjs", () => ({ useSignIn: () => ({ signIn: { sso } }) }));
vi.mock("@/lib/roll-actions", () => ({
  rollLogin: vi.fn(),
  getRollGreeting: vi.fn(async () => null),
}));
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
it("accepts a pasted roll, validates the department and retains the roll on back", () => {
  render(<LoginForm rejected={false} />);
  const input = screen.getByLabelText("Roll number");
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

async function enterRoll() {
  const view = render(<LoginForm rejected={false} />);
  fireEvent.change(screen.getByLabelText("Roll number"), {
    target: { value: "2408001" },
  });
  fireEvent.click(screen.getByText("Continue"));
  await act(async () => {});
  return view;
}

it("greets a student with their name and profile photo", async () => {
  // jsdom never loads images, so report them as already loaded.
  vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(true);
  vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(
    80,
  );
  vi.mocked(getRollGreeting).mockResolvedValueOnce({
    name: "Arif",
    image: "https://img.clerk.com/arif",
  });
  const { container } = await enterRoll();
  expect(getRollGreeting).toHaveBeenLastCalledWith("2408001");
  expect(screen.getByText("Welcome back, Arif")).toBeTruthy();
  expect(container.querySelector("img")?.getAttribute("src")).toBe(
    "https://img.clerk.com/arif",
  );
});

it("shows an initial when the student has no photo", async () => {
  vi.mocked(getRollGreeting).mockResolvedValueOnce({
    name: "Arif",
    image: null,
  });
  await enterRoll();
  expect(screen.getByText("A")).toBeTruthy();
});

it("keeps the neutral welcome when the lookup finds nobody or fails", async () => {
  await enterRoll();
  expect(screen.getByText("Welcome to Mechowarts")).toBeTruthy();
  cleanup();
  vi.mocked(getRollGreeting).mockRejectedValueOnce(new Error("offline"));
  await enterRoll();
  expect(screen.getByText("Welcome to Mechowarts")).toBeTruthy();
  expect(screen.getByLabelText("Password")).toBeTruthy();
});

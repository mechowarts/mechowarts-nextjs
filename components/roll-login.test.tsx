// @vitest-environment jsdom
import { it, expect, vi, afterEach } from "vitest";
import {
  act,
  render,
  cleanup,
  screen,
  fireEvent,
} from "@testing-library/react";
import { lookupRoll, type RollLookup } from "@/lib/roll-actions";
import LoginForm from "./roll-login";
const sso = vi.hoisted(() => vi.fn().mockResolvedValue({}));
vi.mock("@clerk/nextjs", () => ({ useSignIn: () => ({ signIn: { sso } }) }));
vi.mock("@/lib/roll-actions", () => ({
  rollLogin: vi.fn(),
  lookupRoll: vi.fn(),
}));
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.mocked(lookupRoll).mockReset();
});

const found = (next: RollLookup["next"], name: string | null = null) => ({
  next,
  name,
  image: null,
});

async function enterRoll(
  answer: RollLookup | null = found("password"),
  roll = "2408001",
) {
  vi.mocked(lookupRoll).mockResolvedValueOnce(answer);
  const view = render(<LoginForm rejected={false} />);
  fireEvent.change(screen.getByLabelText("Roll number"), {
    target: { value: roll },
  });
  fireEvent.click(screen.getByText("Continue"));
  await act(async () => {});
  return view;
}
const mode = (container: HTMLElement) =>
  container.querySelector<HTMLInputElement>("input[name=mode]")?.value;

it("accepts a pasted roll, checks the department and keeps the roll on Change", async () => {
  render(<LoginForm rejected={false} />);
  const input = screen.getByLabelText("Roll number");
  fireEvent.change(input, { target: { value: "2407001" } });
  fireEvent.click(screen.getByText("Continue"));
  expect(screen.getByRole("alert")).toBeTruthy();
  expect(lookupRoll).not.toHaveBeenCalled();
  cleanup();
  await enterRoll(found("password"), "24-08-001");
  expect(lookupRoll).toHaveBeenLastCalledWith("2408001");
  expect(screen.getByLabelText("Password")).toBeTruthy();
  fireEvent.click(screen.getByText("Change"));
  expect(screen.getByDisplayValue("2408001")).toBeTruthy();
});

it("starts Google sign in without a roll number", () => {
  render(<LoginForm rejected={false} />);
  fireEvent.click(screen.getByText("Continue with Google"));
  expect(sso).toHaveBeenCalledWith({
    strategy: "oauth_google",
    redirectCallbackUrl: "/sso-callback",
    redirectUrl: "/dashboard",
  });
});

it("carries the page they wanted through both ways to sign in", async () => {
  const back = "/dashboard/notes?note=1";
  vi.mocked(lookupRoll).mockResolvedValueOnce(found("password"));
  const { container } = render(<LoginForm rejected={false} back={back} />);
  fireEvent.click(screen.getByText("Continue with Google"));
  expect(sso).toHaveBeenLastCalledWith({
    strategy: "oauth_google",
    redirectCallbackUrl:
      "/sso-callback?redirect_url=" + encodeURIComponent(back),
    redirectUrl: back,
  });
  fireEvent.change(screen.getByLabelText("Roll number"), {
    target: { value: "2408001" },
  });
  fireEvent.click(screen.getByText("Continue"));
  await act(async () => {});
  expect(
    container.querySelector<HTMLInputElement>("input[name=back]")?.value,
  ).toBe(back);
});

it("greets a returning student with their name and photo", async () => {
  // jsdom never loads images, so report them as already loaded.
  vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(true);
  vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(
    80,
  );
  const { container } = await enterRoll({
    ...found("password", "Arif"),
    image: "https://img.clerk.com/arif",
  });
  expect(screen.getByRole("heading").textContent).toBe("Welcome back, Arif");
  expect(container.querySelector("img")?.getAttribute("src")).toBe(
    "https://img.clerk.com/arif",
  );
  expect(mode(container)).toBe("login");
});

it("opens the new account form by itself for a roll we have not seen", async () => {
  const { container } = await enterRoll(found("register"));
  expect(screen.getByLabelText("Full name")).toBeTruthy();
  expect(mode(container)).toBe("register");
  expect(screen.queryByText(/first time/i)).toBeNull();
  expect(screen.getByText(/At least 4 characters/)).toBeTruthy();
});

it("sends Google students to Google and still allows a password", async () => {
  const { container } = await enterRoll(found("google", "Arif"));
  expect(screen.queryByLabelText("Password")).toBeNull();
  expect(screen.getAllByText("Continue with Google")).toHaveLength(1);
  fireEvent.click(screen.getByText("Use a password instead"));
  expect(mode(container)).toBe("register");
});

it("says so when the series is not set up", async () => {
  await enterRoll(found("closed"));
  expect(screen.getByRole("heading").textContent).toBe(
    "Your series is not here yet",
  );
  expect(screen.queryByLabelText("Full name")).toBeNull();
});

it("keeps the roll and asks to try again when the check fails", async () => {
  await enterRoll(null);
  expect(screen.getByRole("alert").textContent).toContain("try again");
  expect(screen.getByDisplayValue("2408001")).toBeTruthy();
});

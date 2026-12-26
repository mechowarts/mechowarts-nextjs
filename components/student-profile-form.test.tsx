// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { saveStudentProfile } from "@/lib/student-profile-actions";
import {
  PROFILE_FIELD_KEYS,
  PROFILE_SAVED,
  type ProfileDetails,
} from "@/lib/student-profile";
import StudentProfileForm from "./student-profile-form";

vi.mock("@/lib/student-profile-actions", () => ({
  saveStudentProfile: vi.fn(),
}));
afterEach(() => {
  cleanup();
  sessionStorage.clear();
  vi.clearAllMocks();
});
const initial = Object.fromEntries(
  PROFILE_FIELD_KEYS.map((key) => [
    key,
    { value: null, visibility: "private" },
  ]),
) as ProfileDetails;

it("saves who can see the profile and keeps the choice on screen", async () => {
  vi.mocked(saveStudentProfile).mockResolvedValue(PROFILE_SAVED);
  const user = userEvent.setup();
  render(
    <StudentProfileForm roll="2408001" audience="public" initial={initial} />,
  );
  const choice = () =>
    screen.getByRole<HTMLInputElement>("radio", { name: "My series" });
  await user.click(choice());
  await user.type(screen.getByLabelText("Hometown"), "Bogura");
  await user.click(screen.getByRole("button", { name: "Save profile" }));
  expect(await screen.findByText(PROFILE_SAVED)).toBeTruthy();
  const form = vi.mocked(saveStudentProfile).mock.calls[0][1];
  expect(form.get("audience-profile")).toBe("series");
  expect(form.get("hometown")).toBe("Bogura");
  expect(form.get("audience-hometown")).toBe("private");
  expect(choice().checked).toBe(true);
  expect(screen.queryByRole("button", { name: "Save profile" })).toBeNull();
});

it("asks for a real number before it saves, and lets old answers be", async () => {
  vi.mocked(saveStudentProfile).mockResolvedValue(PROFILE_SAVED);
  const user = userEvent.setup();
  render(
    <StudentProfileForm
      roll="2408001"
      audience="public"
      initial={{
        ...initial,
        bloodGroup: { value: "purple", visibility: "private" },
      }}
    />,
  );
  const number = screen.getByLabelText<HTMLInputElement>("WhatsApp");
  await user.type(number, "abc");
  expect(screen.queryByRole("alert")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Save profile" }));
  expect(screen.getByRole("alert").textContent).toContain("phone number");
  expect(document.activeElement).toBe(number);
  expect(saveStudentProfile).not.toHaveBeenCalled();
  await user.clear(number);
  await user.type(number, "+880 1712 345678");
  await user.click(screen.getByRole("button", { name: "Save profile" }));
  expect(await screen.findByText(PROFILE_SAVED)).toBeTruthy();
  const form = vi.mocked(saveStudentProfile).mock.calls[0][1];
  expect(form.get("bloodGroup")).toBe("purple");
});

it("keeps unsaved changes for whoever made them until they are saved", async () => {
  const user = userEvent.setup();
  const form = (roll: string) => (
    <StudentProfileForm
      key={roll}
      roll={roll}
      audience="public"
      initial={initial}
    />
  );
  const home = () => screen.getByLabelText<HTMLInputElement>("Hometown").value;
  render(form("2408001"));
  await user.type(screen.getByLabelText("Hometown"), "Bogura");
  cleanup();
  render(form("2408002"));
  expect(home()).toBe("");
  cleanup();
  render(form("2408001"));
  expect(home()).toBe("Bogura");
  await user.click(screen.getByRole("button", { name: "Discard" }));
  expect(home()).toBe("");
  cleanup();
  render(form("2408001"));
  expect(home()).toBe("");
});

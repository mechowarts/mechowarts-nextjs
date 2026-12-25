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
afterEach(cleanup);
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

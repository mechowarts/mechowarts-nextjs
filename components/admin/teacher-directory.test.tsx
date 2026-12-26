// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";

import {
  deleteTeacherProfileAction,
  updateTeacherProfileAction,
} from "@/lib/schedule/actions";
import TeacherDirectory from "./teacher-directory";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/lib/schedule/actions", () => ({
  deleteTeacherProfileAction: vi.fn().mockResolvedValue({ ok: true }),
  updateTeacherProfileAction: vi.fn().mockResolvedValue({ ok: true }),
}));
afterEach(cleanup);

const directory = [
  { name: "Anika Rahmen", fullName: "Anika Rahmen", version: 1, unused: true },
  { name: "FRB", fullName: "Faisal Rahman Badal", version: 2, unused: false },
];

it("searches the RUET profiles and deletes only an unused teacher", async () => {
  const user = userEvent.setup();
  render(<TeacherDirectory directory={directory} canEdit />);
  await user.click(screen.getByRole("button", { name: /Faisal Rahman/ }));
  expect(screen.queryByRole("button", { name: "Delete teacher" })).toBeNull();
  await user.click(screen.getByLabelText("RUET profile"));
  await user.type(screen.getByLabelText("Search RUET profiles"), "sarkar ajay");
  await user.click(screen.getByRole("button", { name: /Ajay Krishno Sarkar/ }));
  await user.click(screen.getByRole("button", { name: "Save" }));
  expect(updateTeacherProfileAction).toHaveBeenCalledWith(
    expect.objectContaining({
      name: "FRB",
      ruetProfile: "https://www.ruet.ac.bd/aksarkar",
    }),
  );

  await user.click(screen.getByRole("button", { name: /Anika Rahmen/ }));
  await user.click(screen.getByRole("button", { name: "Delete teacher" }));
  const question = within(screen.getByRole("alertdialog"));
  await user.click(question.getByRole("button", { name: "Delete" }));
  expect(deleteTeacherProfileAction).toHaveBeenCalledWith({
    name: "Anika Rahmen",
  });
});

// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import TeacherAvatar from "./teacher-avatar";

afterEach(cleanup);
it.each([
  ["Dr. Md. Rokunuzzaman", "RO"],
  ["Md. Shahriar Kabir", "SK"],
  ["Nusrat Jahan (Math)", "NJ"],
  ["Prof. Dr. Anika Rahman", "AR"],
  ["Teacher not set", "?"],
])("uses the name itself for the initials of %s", (name, initials) => {
  const { container } = render(<TeacherAvatar name={name} />);
  expect(container.textContent).toBe(initials);
});

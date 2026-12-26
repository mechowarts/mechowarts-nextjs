// @vitest-environment jsdom
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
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

it("makes pictures from RUET small, and takes the original if it can't", async () => {
  const photo = "https://www.ruet.ac.bd/public/storage/profile/photo73.jpg";
  const { container } = render(<TeacherAvatar name="Anika" photo={photo} />);
  const picture = () => container.querySelector("img")!;
  expect(picture().getAttribute("loading")).toBe("lazy");
  expect(picture().src).toContain("/_next/image?url=");
  expect(container.textContent).toBe("AN");
  fireEvent.error(picture());
  expect(picture().src).toBe(photo);
  fireEvent.load(picture());
  await waitFor(() => expect(container.textContent).toBe(""));
});

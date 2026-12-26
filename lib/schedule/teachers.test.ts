import { expect, it } from "vitest";
import { shortName, shownNames } from "./teachers";

it("shows a corrected name everywhere, and letters only in a grid", () => {
  const names = (name: string, fullName?: string | null) => {
    const teacher = shownNames(name, fullName);
    return [teacher.teacherName, shortName(teacher)];
  };
  expect(names("FRB", "Faisal Rahman Badal")).toEqual([
    "Faisal Rahman Badal",
    "FRB",
  ]);
  // An old spelling must not stay in the grid.
  expect(names("Nusrat Mitu", "Dr. Nusrat Jahan")).toEqual([
    "Dr. Nusrat Jahan",
    "Dr. Nusrat Jahan",
  ]);
  expect(names("FRB")).toEqual(["FRB", "FRB"]);
  expect(names("Anika Rahman", null)).toEqual(["Anika Rahman", "Anika Rahman"]);
});

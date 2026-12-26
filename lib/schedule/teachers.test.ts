import { expect, it } from "vitest";
import { namedTeachers, shortName, shownNames } from "./teachers";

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

it("keeps a name with a slash in it as one teacher", () => {
  const known = [{ teacherName: "Dr. A / Physics", photo: "a.webp" }];
  expect(namedTeachers(["Dr. A / Physics", "FRB"], known)).toEqual([
    known[0],
    { teacherName: "FRB" },
  ]);
});

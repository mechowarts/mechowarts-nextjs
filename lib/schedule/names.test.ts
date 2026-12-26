import { describe, expect, it } from "vitest";
import {
  codeKey,
  counted,
  findTeacher,
  listed,
  similarTeachers,
  tidy,
} from "./names";

const teachers = [
  { name: "FRB", fullName: "Faisal Rahman Badal" },
  { name: "Anika Rahman", fullName: null },
  { name: "MMA", fullName: "Md. Manirul Alam" },
];

it("reads one course code however it is written", () => {
  for (const code of ["chem 1127", "Chem  1127", " CHEM1127 "])
    expect(codeKey(code)).toBe(codeKey("Chem 1127"));
  expect(codeKey("Chem 1128")).not.toBe(codeKey("Chem 1127"));
  expect(tidy("  Chem   1127 ")).toBe("Chem 1127");
});

describe("teachers", () => {
  it("are found by either name, whatever the capitals and spaces", () => {
    const find = (text: string) => findTeacher(teachers, text)?.name;
    expect(find("anika  rahman")).toBe("Anika Rahman");
    expect(find("frb")).toBe("FRB");
    expect(find("faisal rahman badal")).toBe("FRB");
    expect(find("Anika Rahmen")).toBeUndefined();
    // Two of them exist already, so the one that was typed counts.
    expect(
      findTeacher([...teachers, { name: "anika rahman" }], "anika rahman")
        ?.name,
    ).toBe("anika rahman");
  });

  it("with nearly this name are offered first", () => {
    const like = (text: string) =>
      similarTeachers(teachers, text).map(({ name }) => name);
    expect(like("Anika Rahmen")).toEqual(["Anika Rahman"]);
    expect(like("Dr. Anika Rahman")).toEqual(["Anika Rahman"]);
    expect(like("Faisal Rahman")).toEqual(["FRB"]);
    expect(like("MMB")).toEqual(["MMA"]);
    expect(like("Nusrat Jahan")).toEqual([]);
    expect(like("M")).toEqual([]);
  });
});

it("counts and lists in words", () => {
  expect(counted(1, "credit")).toBe("1 credit");
  expect(counted(0.75, "credit")).toBe("0.75 credits");
  expect(counted(2, "class", "classes")).toBe("2 classes");
  expect(listed(["a", "b", "c"])).toBe("a, b and c");
});

import { describe, expect, it } from "vitest";
import {
  detailIssue,
  profileFieldVisible,
  roleLines,
  visibleDetails,
} from "./student-profile";

it("takes only real blood groups, phone numbers and Facebook profiles", () => {
  for (const value of ["AB-", "", "O+"])
    expect(detailIssue("bloodGroup", value)).toBe("");
  expect(detailIssue("bloodGroup", "purple")).toContain("blood group");
  for (const value of ["০১৭১২৩৪৫৬৭৮", "+880 1712-345678", " 01712345678 "])
    expect(detailIssue("whatsapp", value)).toBe("");
  for (const value of ["abc", "12"])
    expect(detailIssue("whatsapp", value)).toContain("phone number");
  for (const value of ["facebook.com/rahim", "rahim.uddin", ""])
    expect(detailIssue("facebook", value)).toBe("");
  for (const value of ["javascript:alert(1)", "https://example.com/rahim"])
    expect(detailIssue("facebook", value)).toContain("facebook.com");
  expect(detailIssue("hometown", "purple")).toBe("");
});

it("names the roles someone has, each with its series", () => {
  const nobody = { isAdmin: false, repSeries: [], contentSeries: [] };
  expect(roleLines(nobody)).toEqual([]);
  expect(
    roleLines({ ...nobody, repSeries: ["24"], contentSeries: ["24", "22"] }),
  ).toEqual(["Class representative, 24 Series", "Content manager, 22 Series"]);
  expect(roleLines({ ...nobody, contentSeries: ["23", "24"] })).toEqual([
    "Content manager, 23 and 24 Series",
  ]);
  expect(
    roleLines({ ...nobody, isAdmin: true, contentSeries: ["23"] }),
  ).toEqual(["Administrator"]);
});

describe("profileFieldVisible", () => {
  it("shows private fields only to the owner", () => {
    expect(profileFieldVisible("2308001", "2308001", "private")).toBe(true);
    expect(profileFieldVisible("2308002", "2308001", "private")).toBe(false);
  });
  it("shows series fields to the same series only", () => {
    expect(profileFieldVisible("2308002", "2308001", "series")).toBe(true);
    expect(profileFieldVisible("2408001", "2308001", "series")).toBe(false);
  });
  it("shows series_and_juniors to the same series and to higher series codes", () => {
    expect(
      profileFieldVisible("2308002", "2308001", "series_and_juniors"),
    ).toBe(true);
    expect(
      profileFieldVisible("2408001", "2308001", "series_and_juniors"),
    ).toBe(true);
    expect(
      profileFieldVisible("2208001", "2308001", "series_and_juniors"),
    ).toBe(false);
  });
  it("requires a verified viewer for public details", () => {
    expect(profileFieldVisible(null, "2308001", "public")).toBe(false);
    expect(profileFieldVisible("2408001", "2308001", "public")).toBe(true);
  });
});

it("caps field audiences at profile visibility, defaults to hidden and never exposes private values", () => {
  const fields = [
    { fieldKey: "school", value: "School", visibility: "public" },
    { fieldKey: "whatsapp", value: "123", visibility: "private" },
  ];
  expect(visibleDetails(fields, "2408001", "2308001")).toBeNull();
  const rows = [
    { fieldKey: "profile", value: null, visibility: "series" },
    ...fields,
  ];
  expect(visibleDetails(rows, "2408001", "2308001")).toBeNull();
  expect(visibleDetails(rows, "2308002", "2308001")).toEqual([
    { key: "school", label: "School", value: "School" },
  ]);
});

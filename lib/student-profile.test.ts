import { describe, expect, it } from "vitest";
import { visibleDetails, profileFieldVisible } from "./student-profile";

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

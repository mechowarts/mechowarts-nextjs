import { expect, it } from "vitest";
import { coverLink, readCoverLink } from "./cover-handoff";
import type { Cover } from "./report-cover";

const cover: Cover = {
  kind: "Lab report",
  number: "03",
  topic: "Speed & control of a “DC” motor #2, 100%",
  code: "EEE 2288",
  course: "Électro-Mechanical Systems",
  teachers: [
    { name: "Dr. Example", designation: "Professor", department: "Dept." },
  ],
  name: "Arif Hasan",
  roll: "2408901",
  department: "Mechatronics Engineering",
  section: "A",
  group: "B2",
  session: "2024-2025",
  done: "2026-12-20",
  submitted: "2026-12-27",
  style: { logo: true, boxes: false, session: true, marks: false },
};
const hashOf = (value: unknown) =>
  "#covers=" + encodeURIComponent(JSON.stringify(value));

it("takes every cover across unchanged", () => {
  const covers = [cover, { ...cover, number: "04", topic: "Relays", done: "" }];
  const url = new URL(coverLink("https://itqan.example/", covers));
  expect(url.origin + url.pathname).toBe("https://itqan.example/cover");
  expect(url.search).toBe("");
  expect(readCoverLink(url.hash)).toEqual(covers);
});

it("knows a link without covers from a broken one", () => {
  expect(readCoverLink("")).toBeNull();
  expect(readCoverLink("#top")).toBeNull();
  for (const bad of [
    "#covers=%",
    "#covers=nope",
    hashOf(null),
    hashOf({ cover }),
    hashOf({ cover: { ...cover, kind: "Invoice" }, entries: [{}] }),
  ])
    expect(readCoverLink(bad)).toEqual([]);
});

it("cuts down a link someone wrote by hand", () => {
  const covers = readCoverLink(
    hashOf({
      cover: {
        kind: "Report",
        name: "x".repeat(5000),
        roll: 7,
        teachers: Array(99).fill({ name: "T" }),
        style: { logo: "yes" },
      },
      entries: Array(500).fill({ topic: ["no"] }),
    }),
  )!;
  expect(covers).toHaveLength(20);
  expect(covers[0].name).toHaveLength(200);
  expect(covers[0].teachers).toHaveLength(12);
  expect(covers[0]).toMatchObject({ roll: "", topic: "", number: "" });
  expect(covers[0].style.logo).toBe(false);
});

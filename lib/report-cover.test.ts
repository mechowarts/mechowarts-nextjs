// @vitest-environment node
import { PDFDocument } from "pdf-lib";
import { beforeAll, expect, it } from "vitest";
import {
  checkReport,
  loadCoverTools,
  makeCoverPdf,
  type CoverTools,
} from "./cover-pdf";
import {
  A4,
  addEntry,
  coverFileName,
  coverMarks,
  departmentName,
  entryIssue,
  longDate,
  nextNumber,
  printIssue,
  readRoll,
  suggestDates,
  wrap,
  type Cover,
} from "./report-cover";

const teacher = {
  name: "Dr. Example Teacher",
  designation: "Professor",
  department: "Dept. of Electrical & Electronic Engineering",
};
const cover: Cover = {
  kind: "Lab report",
  number: "03",
  topic: "Speed control of a DC motor",
  code: "EEE 2288",
  course: "Electro-Mechanical Systems and Drives Sessional",
  teachers: [teacher],
  name: "Arif Hasan",
  roll: "2408901",
  department: "Mechatronics Engineering",
  section: "",
  group: "",
  session: "2024-2025",
  done: "2026-12-20",
  submitted: "2026-12-27",
  style: { logo: true, boxes: false, session: true, marks: false },
};
let tools: CoverTools;
beforeAll(async () => {
  tools = await loadCoverTools();
});
const words = (c: Cover) =>
  coverMarks(c, tools.measure, 0.8).flatMap((m) =>
    m.type === "text" ? [m.text] : [],
  );

it("suggests the last lab and the next one", () => {
  const dates = ["2026-12-06", "2026-12-20", "2027-01-03"];
  expect(suggestDates(dates, "2026-12-25")).toEqual({
    done: "2026-12-20",
    submitted: "2027-01-03",
  });
  // On a lab day, the report from the lab before is due.
  expect(suggestDates(dates, "2026-12-20")).toEqual({
    done: "2026-12-06",
    submitted: "2026-12-20",
  });
  expect(suggestDates([], "2026-12-25")).toEqual({
    done: "",
    submitted: "2026-12-25",
  });
});

it("dates reports handed in together by the latest labs", () => {
  const dates = ["2026-12-01", "2026-12-08", "2026-12-15", "2026-12-22"];
  const one = [{ number: "09", topic: "Motors", done: "2026-12-15" }];
  const two = addEntry(one, dates, "2026-12-22");
  expect(two).toEqual([
    { number: "09", topic: "Motors", done: "2026-12-08" },
    { number: "10", topic: "", done: "2026-12-15" },
  ]);
  const three = addEntry(two, dates, "2026-12-22");
  expect(three.map((e) => e.done)).toEqual(dates.slice(0, 3));
  // No earlier lab is left, so the last one is for them to fill in.
  expect(addEntry(three, dates, "2026-12-22").map((e) => e.done)).toEqual([
    ...dates.slice(0, 3),
    "",
  ]);
});

it("keeps a date someone chose", () => {
  const dates = ["2026-12-08", "2026-12-15", "2026-12-22"];
  const chosen = [{ number: "1", topic: "", done: "2026-12-10" }];
  expect(addEntry(chosen, dates, "2026-12-22").map((e) => e.done)).toEqual([
    "2026-12-10",
    "",
  ]);
});

it("counts on from a plain number only", () => {
  expect(nextNumber("03")).toBe("04");
  expect(nextNumber("9")).toBe("10");
  expect(nextNumber("3 (a)")).toBe("");
});

it("words an assignment differently and never dates an experiment", () => {
  expect(words(cover)).toContain("Date of experiment");
  const text = words({ ...cover, kind: "Assignment" });
  expect(text).toContain("Assignment no.");
  expect(text).not.toContain("Date of experiment");
});

it("leaves out empty lines", () => {
  const text = words({ ...cover, number: " ", topic: "", done: "" });
  expect(text).not.toContain("Experiment no.");
  expect(text).not.toContain("Experiment");
  expect(text).not.toContain("Date of experiment");
});

it("keeps everything on the page, even with a very long cover", () => {
  const long = {
    ...cover,
    topic: "Observation of the characteristics of a machine ".repeat(4),
    course: "A".repeat(200),
    group: "B2",
    teachers: [teacher, teacher, teacher, teacher],
    style: { logo: true, boxes: true, session: true, marks: true },
  };
  for (const item of [cover, long]) {
    const marks = coverMarks(item, tools.measure, 0.8);
    for (const mark of marks) {
      const [x1, x2, y1, y2] =
        mark.type === "line"
          ? [mark.x1, mark.x2, mark.y1, mark.y2]
          : mark.type === "logo"
            ? [mark.x, mark.x + mark.width, mark.y, mark.y + mark.height]
            : [mark.x, mark.x + mark.width, mark.y - mark.size, mark.y];
      expect(x1).toBeGreaterThanOrEqual(60);
      expect(x2).toBeLessThanOrEqual(A4.width - 60);
      expect(y1).toBeGreaterThanOrEqual(40);
      expect(y2).toBeLessThanOrEqual(A4.height - 40);
    }
    // The work must end above the names.
    const at = (text: string) =>
      marks.find((m) => m.type === "text" && m.text === text) as { y: number };
    expect(at("Date of submission").y).toBeLessThan(at("Submitted by").y);
  }
});

it("breaks a word that is wider than the page", () => {
  expect(wrap("aaaaaa bb", 3, (text) => text.length)).toEqual([
    "aaa",
    "aaa",
    "bb",
  ]);
});

it("only writes real dates", () => {
  expect(longDate("2026-01-05")).toBe("5 January 2026");
  for (const bad of ["", "soon", "2026-13-40", "25/12/2026"])
    expect(longDate(bad)).toBe("");
});

it("names the file without characters Windows refuses", () => {
  expect(coverFileName([cover])).toBe("2408901 EEE 2288 Lab report 03.pdf");
  expect(coverFileName([cover, { ...cover, number: "05" }])).toBe(
    "2408901 EEE 2288 Lab report 03 to 05.pdf",
  );
  expect(coverFileName([{ ...cover, number: "3/4: a" }])).toBe(
    "2408901 EEE 2288 Lab report 3-4- a.pdf",
  );
});

it("knows the departments that teach here", () => {
  expect(departmentName("MTE")).toBe("Dept. of Mechatronics Engineering");
  expect(departmentName("XYZ")).toBe("");
});

it("makes a page for each cover and puts the report after it", async () => {
  const report = await PDFDocument.create();
  report.addPage([300, 400]);
  report.addPage([300, 400]);
  const bytes = await report.save();
  const made = await PDFDocument.load(
    await makeCoverPdf([cover], { report: bytes.buffer as ArrayBuffer }),
  );
  expect(made.getPages().map((page) => Math.round(page.getWidth()))).toEqual([
    595, 300, 300,
  ]);
  const two = await PDFDocument.load(await makeCoverPdf([cover, cover]));
  expect(two.getPageCount()).toBe(2);
});

it("says which letters it can't print, and still makes the file", async () => {
  expect(tools.missing("Résistance 5° é")).toEqual([]);
  expect(tools.missing("10 Ω রোধ")).toContain("Ω");
  const odd = { ...cover, topic: "Measuring 10 Ω" };
  await expect(makeCoverPdf([odd])).resolves.toBeInstanceOf(Uint8Array);
});

it("names the parts that are in Bangla once, not their letters", () => {
  expect(printIssue([cover], tools.missing)).toBe("");
  const bangla = { ...cover, name: "আরিফ হাসান", topic: "রোধ মাপা" };
  expect(printIssue([bangla, bangla], tools.missing)).toBe(
    "The PDF can’t print Bangla yet. Write your name and the name of the experiment in English letters.",
  );
  expect(
    printIssue([{ ...bangla, topic: "Measuring 10 Ω" }], tools.missing),
  ).toBe(
    "The PDF can’t print Bangla yet. Write your name in English letters. The PDF can’t print Ω. Take it out of the name of the experiment.",
  );
});

it("questions a number under one and dates the wrong way round", () => {
  const issue = (part: Partial<Cover>, kind: Cover["kind"] = "Lab report") =>
    entryIssue({ ...cover, ...part }, kind, cover.submitted);
  for (const number of ["01", "3", "", "2(a)"])
    expect(issue({ number })).toBe("");
  for (const number of ["0", "00", "-2"])
    expect(issue({ number })).toContain("start at 1");
  expect(issue({ done: cover.submitted })).toBe("");
  expect(issue({ done: "2026-12-28" })).toContain("after the date");
  expect(issue({ done: "2026-12-28" }, "Assignment")).toBe("");
});

it("explains a report it can't read", async () => {
  const text = new TextEncoder().encode("not a pdf").buffer as ArrayBuffer;
  expect(await checkReport(text)).toMatch(/couldn’t be read/);
});

it("reads the department and session from a roll number", () => {
  expect(readRoll("2408901")).toEqual({
    department: "Mechatronics Engineering",
    session: "2024-2025",
  });
  expect(readRoll(" 2303001 ").department).toBe(
    "Computer Science & Engineering",
  );
  expect(readRoll("2499001").department).toBe("");
  expect(readRoll("24080")).toEqual({ department: "", session: "" });
});

it("prints the student's own department and section", () => {
  const text = words({
    ...cover,
    department: "Civil Engineering",
    roll: "2400061",
    section: "B",
  });
  expect(text).toContain("Department of Civil Engineering");
  expect(text).toContain("Section: B");
  expect(text).not.toContain("Department of Mechatronics Engineering");
});

it("leaves out what nobody typed", () => {
  const text = words({ ...cover, department: "", roll: "", session: "" });
  expect(text.some((line) => /^(Department of|Roll|Series)/.test(line))).toBe(
    false,
  );
});

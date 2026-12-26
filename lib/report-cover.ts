export type CoverTeacher = {
  name: string;
  designation: string;
  department: string;
};
export type CoverCourse = {
  code: string;
  title: string;
  lab: boolean;
  teachers: CoverTeacher[];
  /** The days this student has the course, oldest first. */
  dates: string[];
};
export const kinds = ["Lab report", "Assignment", "Report"] as const;
export type CoverKind = (typeof kinds)[number];
export type CoverEntry = { number: string; topic: string; done: string };
export type CoverStyle = {
  logo: boolean;
  boxes: boolean;
  session: boolean;
  marks: boolean;
};
export type Cover = CoverEntry & {
  kind: CoverKind;
  code: string;
  course: string;
  teachers: CoverTeacher[];
  name: string;
  roll: string;
  /** The student's own department, by its full name. */
  department: string;
  section: string;
  group: string;
  session: string;
  submitted: string;
  style: CoverStyle;
};

/** The departments that give degrees, by the third and fourth digit of a roll. */
export const studentDepartments = {
  "00": "Civil Engineering",
  "01": "Electrical & Electronic Engineering",
  "02": "Mechanical Engineering",
  "03": "Computer Science & Engineering",
  "04": "Electronics & Telecommunication Engineering",
  "05": "Industrial & Production Engineering",
  "06": "Ceramic & Metallurgical Engineering",
  "07": "Urban & Regional Planning",
  "08": "Mechatronics Engineering",
  "09": "Architecture",
  "10": "Electrical & Computer Engineering",
  "11": "Chemical Engineering",
  "12": "Building Engineering & Construction Management",
  "13": "Materials Science & Engineering",
} as const;
const byCode: Record<string, string> = studentDepartments;
const DEPARTMENTS: Record<string, string> = {
  CE: byCode["00"],
  EEE: byCode["01"],
  ME: byCode["02"],
  CSE: byCode["03"],
  ETE: byCode["04"],
  IPE: byCode["05"],
  CME: byCode["06"],
  URP: byCode["07"],
  MTE: byCode["08"],
  Arch: byCode["09"],
  ECE: byCode["10"],
  ChE: byCode["11"],
  BECM: byCode["12"],
  MSE: byCode["13"],
  Chem: "Chemistry",
  Math: "Mathematics",
  Phy: "Physics",
  Hum: "Humanities",
};
export const departmentName = (code: string) =>
  DEPARTMENTS[code] ? "Dept. of " + DEPARTMENTS[code] : "";

/** What a full roll number says about a student: 2408901 is 24 series, MTE. */
export function readRoll(roll: string) {
  const [, year, code] = /^(\d{2})(\d{2})\d{3}$/.exec(roll.trim()) ?? [];
  if (!year) return { department: "", session: "" };
  return {
    department: byCode[code] ?? "",
    session: "20" + year + "-" + (2001 + Number(year)),
  };
}

/** "2026-12-25" as "25 December 2026". Anything else stays off the cover. */
export function longDate(value: string) {
  const time = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? Date.parse(value + "T00:00:00Z")
    : NaN;
  if (Number.isNaN(time)) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(time);
}

/** A report is due at the next class, for the experiment of the one before. */
export function suggestDates(dates: string[], today: string) {
  const submitted = dates.find((date) => date >= today) ?? today;
  return {
    submitted,
    done: dates.findLast((date) => date < submitted) ?? "",
  };
}

/**
 * Adds the next experiment. Reports handed in together are for the latest labs
 * before that day, so the suggested dates move back to make room. Dates someone
 * chose themselves stay as they are.
 */
export function addEntry(
  entries: CoverEntry[],
  dates: string[],
  submitted: string,
): CoverEntry[] {
  const past = dates.filter((date) => date < submitted);
  const latest = (count: number) =>
    Array.from(
      { length: count },
      (_, i) => past[past.length - count + i] ?? "",
    );
  const suggested = latest(entries.length);
  const room = past.length > entries.length;
  const untouched = entries.every((entry, i) => entry.done === suggested[i]);
  const next = {
    number: nextNumber(entries[entries.length - 1].number),
    topic: "",
    done: "",
  };
  const all = [...entries, next];
  if (!room || !untouched) return all;
  const moved = latest(all.length);
  return all.map((entry, i) => ({ ...entry, done: moved[i] }));
}

/** "03" becomes "04". Anything that isn't a plain number is left to them. */
export function nextNumber(number: string) {
  const value = number.trim();
  if (!/^\d{1,3}$/.test(value)) return "";
  return String(Number(value) + 1).padStart(value.length, "0");
}

/** What is wrong with one entry, in words for the student. */
export function entryIssue(
  entry: CoverEntry,
  kind: CoverKind,
  submitted: string,
) {
  if (/^-?\d+$/.test(entry.number.trim()) && Number(entry.number) < 1)
    return "Numbers start at 1.";
  if (kind === "Lab report" && submitted && entry.done > submitted)
    return "This experiment is after the date of submission. Check both dates.";
  return "";
}

/** Everything someone can write on a cover, and what to call it. */
const texts = (cover: Cover): [what: string, text: string][] => [
  ["your name", cover.name],
  ["your roll number", cover.roll],
  ["your section", cover.section],
  ["your group", cover.group],
  ["your session", cover.session],
  ["the course code", cover.code],
  ["the course title", cover.course],
  ["the number", cover.number],
  [
    cover.kind === "Lab report" ? "the name of the experiment" : "the topic",
    cover.topic,
  ],
  ...cover.teachers.map((teacher): [string, string] => [
    "the teacher",
    [teacher.name, teacher.designation, teacher.department].join(" "),
  ]),
];
const listed = (items: Set<string>) =>
  new Intl.ListFormat("en-GB").format(items);

/** Which parts the PDF would leave empty, and what to do about it. */
export function printIssue(
  covers: Cover[],
  missing: (text: string) => string[],
) {
  const bangla = new Set<string>();
  const other = new Set<string>();
  const letters = new Set<string>();
  for (const [what, text] of covers.flatMap(texts)) {
    const gone = missing(text);
    if (/\p{Script=Bengali}/u.test(text)) bangla.add(what);
    else if (gone.length) {
      other.add(what);
      for (const letter of gone) letters.add(letter);
    }
  }
  return [
    bangla.size &&
      `The PDF can’t print Bangla yet. Write ${listed(bangla)} in English letters.`,
    other.size &&
      `The PDF can’t print ${[...letters].join(" ")}. Take it out of ${listed(other)}.`,
  ]
    .filter(Boolean)
    .join(" ");
}

/** The name of the saved file. */
export function coverFileName(covers: Cover[]) {
  const [first] = covers;
  const last = covers[covers.length - 1];
  const numbers =
    covers.length > 1 ? first.number + " to " + last.number : first.number;
  const name = [first.roll, first.code, first.kind, numbers]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(" ")
    .replace(/[\\/:*?"<>|]+/g, "-");
  return name + ".pdf";
}

export const A4 = { width: 595.28, height: 841.89 };
export type Font = "regular" | "bold" | "italic";
export type Measure = (text: string, size: number, font: Font) => number;
/** What to draw, in points from the top left. Text sits on its baseline. */
export type Mark =
  | {
      type: "text";
      x: number;
      y: number;
      width: number;
      size: number;
      font: Font;
      text: string;
    }
  | {
      type: "line";
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      weight: number;
    }
  | { type: "logo"; x: number; y: number; width: number; height: number };

/** Splits text to fit a width. A word that is too long is broken up. */
export function wrap(
  text: string,
  width: number,
  measure: (text: string) => number,
) {
  const lines: string[] = [];
  let line = "";
  for (let word of text.split(/\s+/).filter(Boolean)) {
    if (line && measure(line + " " + word) <= width) {
      line += " " + word;
      continue;
    }
    if (line) lines.push(line);
    while (measure(word) > width && word.length > 1) {
      let cut = word.length - 1;
      while (cut > 1 && measure(word.slice(0, cut)) > width) cut--;
      lines.push(word.slice(0, cut));
      word = word.slice(cut);
    }
    line = word;
  }
  if (line) lines.push(line);
  return lines;
}

// The left side has room for a staple or a spiral.
const LEFT = 85;
const RIGHT = A4.width - 62;
const TOP = 68;
const BOTTOM = A4.height - 68;
const MIDDLE = (LEFT + RIGHT) / 2;
const LOGO = 92;

function layOut(cover: Cover, measure: Measure, logo: number, scale: number) {
  const marks: Mark[] = [];
  let y = TOP;
  const write = (
    text: string,
    size: number,
    font: Font,
    box: { x: number; width: number; center?: boolean },
  ) => {
    const lines = wrap(text, box.width, (part) => measure(part, size, font));
    for (const line of lines) {
      const width = measure(line, size, font);
      marks.push({
        type: "text",
        x: box.center ? box.x + (box.width - width) / 2 : box.x,
        y: y + size * 0.95,
        width,
        size,
        font,
        text: line,
      });
      y += size * 1.32;
    }
  };
  const line = (x1: number, y1: number, x2: number, y2: number, weight = 0.8) =>
    marks.push({ type: "line", x1, y1, x2, y2, weight });
  const page = { x: LEFT, width: RIGHT - LEFT, center: true };
  const gap = (size: number) => (y += size * scale);
  const body = 14 * scale;

  write("Heaven’s Light is Our Guide", 12 * scale, "italic", page);
  gap(12);
  write(
    "Rajshahi University of Engineering & Technology",
    18 * scale,
    "bold",
    page,
  );
  gap(2);
  if (cover.department)
    write("Department of " + cover.department, 15 * scale, "regular", page);
  if (logo) {
    gap(16);
    const height = LOGO * scale;
    const width = Math.min(height * logo, page.width);
    marks.push({ type: "logo", x: MIDDLE - width / 2, y, width, height });
    y += height;
  }

  gap(logo ? 24 : 54);
  write(cover.kind, 24 * scale, "bold", page);
  const title = measure(cover.kind, 24 * scale, "bold");
  gap(6);
  line(MIDDLE - title / 2, y, MIDDLE + title / 2, y, 1.6);
  gap(logo ? 26 : 44);

  const lab = cover.kind === "Lab report";
  const rows = [
    ["Course code", cover.code],
    ["Course title", cover.course],
    [lab ? "Experiment no." : cover.kind + " no.", cover.number],
    [lab ? "Experiment" : "Topic", cover.topic],
    ["Date of experiment", lab ? longDate(cover.done) : ""],
    ["Date of submission", longDate(cover.submitted)],
  ].filter(([, value]) => value.trim());
  const label =
    Math.max(0, ...rows.map(([name]) => measure(name, body, "bold"))) + 14;
  for (const [name, value] of rows) {
    const start = y;
    write(name, body, "bold", { x: LEFT, width: label });
    y = start;
    write(":", body, "bold", { x: LEFT + label, width: 10 });
    y = start;
    write(value, body, "regular", {
      x: LEFT + label + 14,
      width: RIGHT - LEFT - label - 14,
    });
    gap(5);
  }
  const above = y;

  // The names stay at the foot of the page, so measure them first.
  const pad = cover.style.boxes ? 10 : 0;
  const half = (RIGHT - LEFT) / 2;
  const started = marks.length;
  const column = (side: number, heading: string, people: string[][]) => {
    y = pad * scale;
    const box = {
      x: LEFT + side * half + (side && !pad ? 12 : pad),
      width: half - (pad ? pad * 2 : 12),
    };
    write(heading, body, "bold", box);
    gap(4);
    people.forEach((person, i) => {
      if (i) gap(8);
      person
        .filter((part) => part.trim())
        .forEach((part, n) => write(part, body, n ? "regular" : "bold", box));
    });
    return y + pad * scale;
  };
  const tall = Math.max(
    column(0, "Submitted by", [
      [
        cover.name,
        cover.roll.trim() && "Roll: " + cover.roll,
        cover.section.trim() && "Section: " + cover.section,
        cover.group.trim() && "Group: " + cover.group,
        /^\d{7}$/.test(cover.roll) ? "Series: " + cover.roll.slice(0, 2) : "",
        cover.style.session && cover.session ? "Session: " + cover.session : "",
      ],
    ]),
    column(
      1,
      "Submitted to",
      cover.teachers.map((teacher) => [
        teacher.name,
        teacher.designation,
        teacher.department,
        "RUET",
      ]),
    ),
  );
  const marksBox = cover.style.marks ? 58 * scale : 0;
  const top = BOTTOM - tall - marksBox;
  for (const mark of marks.slice(started))
    if (mark.type === "text") mark.y += top;
  if (pad) {
    for (const at of [top, top + tall]) line(LEFT, at, RIGHT, at);
    for (const at of [LEFT, LEFT + half, RIGHT]) line(at, top, at, top + tall);
  }
  if (marksBox) {
    const from = BOTTOM - 40 * scale;
    y = from + 11 * scale;
    write("Marks", body, "bold", { x: LEFT + 10, width: half });
    y = from + 11 * scale;
    write("Signature", body, "bold", { x: LEFT + half + 10, width: half });
    for (const at of [from, BOTTOM]) line(LEFT, at, RIGHT, at);
    for (const at of [LEFT, LEFT + half, RIGHT]) line(at, from, at, BOTTOM);
  }
  return { marks, fits: above + 18 * scale <= top };
}

/**
 * Places everything on one A4 page. Long titles make the text smaller, never a
 * second page. The preview and the PDF both draw this, so they always match.
 * `logo` is its width divided by its height, or 0 without one.
 */
export function coverMarks(cover: Cover, measure: Measure, logo = 0) {
  let scale = 1;
  let page = layOut(cover, measure, logo, scale);
  while (!page.fits && scale > 0.5) {
    scale -= 0.05;
    page = layOut(cover, measure, logo, scale);
  }
  return page.marks;
}

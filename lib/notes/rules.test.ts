import { expect, it } from "vitest";
import { noteInput, referenceInput } from "./rules";
import { isVideo, noteDriveUrl } from "./words";

const free = {
  kind: "free",
  title: "Fourier series",
  course: "EEE 2297",
  topics: [],
  about: " ",
  links: [],
  driveUrl: "https://drive.google.com/file/d/1AbCdEfGhIjKlMn/view?usp=sharing",
};
const paid = {
  ...free,
  kind: "paid",
  driveUrl: undefined,
  price: 50,
  payTo: "01712-345 678",
};
const problem = (input: unknown) => {
  const read = noteInput.safeParse(input);
  return read.success ? null : read.error.issues[0].message;
};

it("takes only Google Drive files and folders for a free note", () => {
  expect(noteInput.parse(free)).toMatchObject({ about: null });
  expect(
    noteDriveUrl("https://drive.google.com/drive/u/1/folders/1AbC_-x?usp=a"),
  ).toBe("https://drive.google.com/drive/folders/1AbC_-x");
  for (const [pasted, tidy] of [
    ["drive.google.com/drive/folders/1AbC", "drive/folders/1AbC"],
    [" http://drive.google.com/drive/folders/1AbC ", "drive/folders/1AbC"],
    [
      "drive.google.com/file/d/1AbCdEfGhIjKlMnOp/view?usp=sharing",
      "file/d/1AbCdEfGhIjKlMnOp/view",
    ],
  ])
    expect(noteDriveUrl(pasted)).toBe("https://drive.google.com/" + tidy);
  for (const driveUrl of [
    "https://example.com/file/d/1AbCdEfGhIjKlMn/view",
    "https://drive.google.com.example.com/drive/folders/1AbC",
    "https://drive.google.com/drive/my-drive",
    "javascript:alert(1)",
    "",
  ])
    expect(problem({ ...free, driveUrl }), driveUrl).toContain("Google Drive");
});

it("needs a price and a bKash number for a paid note", () => {
  expect(noteInput.parse(paid)).toMatchObject({ payTo: "01712345678" });
  expect(noteInput.parse({ ...paid, payTo: "+৮৮০ ১৭১২৩৪৫৬৭৮" })).toMatchObject({
    payTo: "01712345678",
  });
  expect(problem({ ...paid, price: 5 })).toContain("lowest price");
  expect(problem({ ...paid, price: 10.5 })).toContain("whole number");
  expect(problem({ ...paid, payTo: "0171234" })).toContain("bKash number");
});

it("only links to safe addresses, ten at most", () => {
  const link = { kind: "link", title: "Lecture", url: "https://youtu.be/x" };
  expect(problem({ ...free, links: Array(10).fill(link) })).toBeNull();
  expect(problem({ ...free, links: Array(11).fill(link) })).toContain("10");
  expect(
    noteInput.parse({ ...free, links: [{ ...link, url: "youtu.be/x" }] }).links,
  ).toEqual([link]);
  for (const url of [
    "javascript:alert(1)",
    "http://a.com",
    "data:text/html,x",
    "my notes",
  ])
    expect(problem({ ...free, links: [{ ...link, url }] }), url).toContain(
      "https://",
    );
  expect(isVideo("https://www.youtube.com/watch?v=1")).toBe(true);
  expect(isVideo("https://notyoutube.com/watch?v=1")).toBe(false);
});

it("tidies a transaction ID", () => {
  expect(referenceInput.parse(" blp4x7k2qm ")).toBe("BLP4X7K2QM");
  expect(referenceInput.safeParse("no").success).toBe(false);
});

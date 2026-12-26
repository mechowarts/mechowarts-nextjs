import { expect, it } from "vitest";
import { driveLinkIssue, parseDriveLink, webLink } from "./drive";

const id = "1QEgOgQwAcAjjdEn4H33tUfJykMzDcqNx";

it("takes a link the way people copy it", () => {
  const file = { fileId: id, kind: "file" };
  for (const link of [
    `https://drive.google.com/file/d/${id}/view?usp=sharing`,
    `http://drive.google.com/file/d/${id}/view`,
    `drive.google.com/file/d/${id}/view`,
    ` https://drive.google.com/file/u/1/d/${id}/view `,
    `https://drive.google.com/open?id=${id}`,
  ])
    expect(parseDriveLink(link), link).toEqual(file);
  expect(parseDriveLink(`docs.google.com/presentation/d/${id}/edit`)).toEqual({
    fileId: id,
    kind: "presentation",
  });
});

it("says why a link can't be used", () => {
  expect(driveLinkIssue(`drive.google.com/file/d/${id}/view`)).toBeNull();
  for (const folder of [
    "https://drive.google.com/drive/folders/abc123",
    "drive.google.com/drive/u/0/folders/abc123?usp=sharing",
  ])
    expect(driveLinkIssue(folder), folder).toMatch(/^This is a folder/);
  for (const link of [
    "lecture 1",
    `https://example.com/file/d/${id}/view`,
    // Cut off.
    "https://drive.google.com/file/d/x/view",
    "https://docs.google.com/document/d/abc123/edit",
    "https://drive.google.com/open?id=abc123",
  ])
    expect(driveLinkIssue(link), link).toMatch(/not the link of a file/);
});

it("adds the beginning only to something that is a link", () => {
  expect(webLink("ruet.ac.bd/book.pdf")).toBe("https://ruet.ac.bd/book.pdf");
  expect(webLink("http://ruet.ac.bd")).toBe("http://ruet.ac.bd");
  expect(webLink("Chapter 1")).toBe("Chapter 1");
  expect(webLink("  ")).toBeNull();
});

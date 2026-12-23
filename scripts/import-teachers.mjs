import { readFile, writeFile } from "node:fs/promises";
import { JSDOM } from "jsdom";

const source = "https://www.mte.ruet.ac.bd/teacher_list";
const faculty = JSON.parse(
  await readFile(new URL("../data/ruet-faculty.json", import.meta.url), "utf8"),
).filter((person) => person.department === "MTE");
const response = await fetch(source, { signal: AbortSignal.timeout(20000) });
if (!response.ok) throw new Error("RUET returned HTTP " + response.status);
const dom = new JSDOM(await response.text(), { url: source });
try {
  const contacts = new Map();
  for (const row of dom.window.document.querySelectorAll("table tr")) {
    const cells = Array.from(row.cells, (cell) =>
      cell.textContent.replace(/\s+/g, " ").trim(),
    );
    if (cells[4] !== "MTE") continue;
    const link = row.cells[1].querySelector("a")?.href;
    if (!link || cells.length !== 8)
      throw new Error("Unexpected RUET directory layout");
    const path = new URL(link).pathname;
    const [, , , designation, , email, phone, office] = cells;
    if (
      contacts.has(path) ||
      !designation ||
      !/^\S+@\S+\.\S+$/.test(email) ||
      !/^\+?[\d ()-]+$/.test(phone)
    )
      throw new Error("Check RUET contact details for " + path);
    contacts.set(path, { designation, phone, email, office });
  }
  // Keep contact details out of the shared course and schedule catalog.
  const members = faculty.map(({ profile }) => {
    const contact = contacts.get(new URL(profile).pathname);
    if (!contact) throw new Error("No MTE contact match for " + profile);
    return { profile, ...contact };
  });
  if (!members.length || members.length !== contacts.size)
    throw new Error("Check the MTE faculty roster before updating contacts.");
  await writeFile(
    new URL("../data/ruet-teacher-contacts.json", import.meta.url),
    JSON.stringify({ source, members }, null, 2) + "\n",
  );
  console.log(
    "Imported " +
      members.length +
      " MTE contacts, including " +
      members.filter((m) => m.office).length +
      " offices.",
  );
} finally {
  dom.window.close();
}

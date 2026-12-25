// Names and positions for the report cover, from RUET's public teacher lists.
// Contact details on those pages are left out on purpose.
import { writeFile } from "node:fs/promises";
import { JSDOM } from "jsdom";

const departments =
  "Arch BECM CE Chem ChE CME CSE ECE EEE ETE Hum IPE Math ME MSE MTE Phy URP".split(
    " ",
  );
const teachers = [];
for (const department of departments) {
  const source =
    "https://www." + department.toLowerCase() + ".ruet.ac.bd/teacher_list";
  const response = await fetch(source, { signal: AbortSignal.timeout(40000) });
  if (!response.ok)
    throw new Error(department + " returned HTTP " + response.status);
  const dom = new JSDOM(await response.text());
  const found = [];
  for (const row of dom.window.document.querySelectorAll("table tr")) {
    const cells = Array.from(row.cells, (cell) =>
      cell.textContent.replace(/\s+/g, " ").trim(),
    );
    if (cells[4] !== department) continue;
    const name = cells[1].replace(/ \./g, ".");
    const designation = cells[3];
    if (!name || !designation)
      throw new Error("Unexpected list for " + department);
    // The lists name a few people twice.
    if (!found.some((person) => person.name === name))
      found.push({ name, designation, department });
  }
  dom.window.close();
  if (!found.length) throw new Error("No teachers for " + department);
  teachers.push(...found);
}
teachers.sort((a, b) => a.name.localeCompare(b.name));
await writeFile(
  new URL("../data/ruet-cover-teachers.json", import.meta.url),
  JSON.stringify(teachers, null, 2) + "\n",
);
console.log("Saved " + teachers.length + " teachers");

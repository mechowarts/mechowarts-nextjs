import { writeFile } from "node:fs/promises";
import { JSDOM } from "jsdom";

const source = "https://www.mte.ruet.ac.bd/staff";
const response = await fetch(source, { signal: AbortSignal.timeout(20000) });
if (!response.ok) throw new Error("RUET returned HTTP " + response.status);
const dom = new JSDOM(await response.text(), { url: source });
try {
  const cards = [...dom.window.document.querySelectorAll(".staff_list .card")];
  if (!cards.length)
    throw new Error("No RUET staff cards found. Keeping existing directory.");
  const members = cards.map((card) => {
    const read = (selector) =>
      card.querySelector(selector)?.textContent.replace(/\s+/g, " ").trim() ??
      "";
    const contact = (icon) =>
      read('[id^="contact_"] span:has(.fa-' + icon + ")");
    const name = read(".title");
    const role = read(".designation");
    const id = card.querySelector('[id^="desc_"]')?.id.slice(5);
    if (!id || !name || !role || read('[id^="desc_"] .dept') !== "MTE")
      throw new Error(
        "Unexpected RUET staff card. Check the source before refreshing.",
      );
    const photo = card.querySelector("img")?.src;
    return {
      id,
      name,
      role,
      photo:
        photo && new URL(photo).origin === new URL(source).origin
          ? photo
          : null,
      phone: contact("phone"),
      email: contact("envelope"),
      office: contact("map-marker"),
    };
  });
  if (new Set(members.map((m) => m.id)).size !== members.length)
    throw new Error("Duplicate RUET staff IDs");
  await writeFile(
    new URL("../data/ruet-staff.json", import.meta.url),
    JSON.stringify({ source, members }, null, 2) + "\n",
  );
  console.log("Imported " + members.length + " MTE staff members.");
} finally {
  dom.window.close();
}

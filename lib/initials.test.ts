import { expect, it } from "vitest";
import { initials } from "./initials";

it.each([
  ["Niloy Ahmed", "NA"],
  ["Arif", "AR"],
  ["Dr. Md. Rokunuzzaman", "RO"],
  ["Nafis 😛 Iqbal", "NI"],
  ["Nafis 😛", "NA"],
  ["😛", ""],
  ["2408001", ""],
  ["কৃষ্ণা রায়", "কৃরা"],
  ["ক্ষমা", "ক্ষমা"],
  ["𝒜rif", "𝒜R"],
])("takes whole letters from %s", (name, letters) => {
  expect(initials(name)).toBe(letters);
  expect(initials(name).isWellFormed()).toBe(true);
});

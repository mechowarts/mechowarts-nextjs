import { expect, it } from "vitest";
import { locate } from "@/components/dashboard/places";
import manifest from "./manifest";

it("declares an installable standalone app with maskable icons", () => {
  const data = manifest();
  expect(data.name).toBe("Mechowarts — RUET Mechatronics Portal");
  expect(data.start_url).toBe("/dashboard");
  expect(data.scope).toBe("/");
  expect(data.display).toBe("standalone");
  expect(data.theme_color).toBe("#0b6e66");
  const icons = data.icons ?? [];
  expect(icons).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ sizes: "192x192", purpose: "any" }),
      expect.objectContaining({ sizes: "512x512", purpose: "any" }),
      expect.objectContaining({ sizes: "512x512", purpose: "maskable" }),
    ]),
  );
});

it("calls its shortcuts what the menu calls them", () => {
  const shortcuts = manifest().shortcuts ?? [];
  expect(shortcuts).toHaveLength(4);
  for (const { name, short_name, url } of shortcuts) {
    const { place, tab } = locate(url);
    expect([name, short_name]).toEqual(Array(2).fill((tab ?? place)?.label));
  }
});

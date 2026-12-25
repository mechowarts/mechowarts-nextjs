import { expect, it } from "vitest";
import { pageAddress } from "./page-address";

it("keeps the page and drops what could point to a person", () => {
  const site = "https://mechowarts.vercel.app";
  expect(pageAddress(site + "/")).toBe(site + "/");
  expect(pageAddress(site + "/cover?from=reel#top")).toBe(site + "/cover");
  expect(pageAddress(site + "/dashboard/family/students?q=2408901")).toBe(
    site + "/dashboard/family/students",
  );
  expect(
    pageAddress(
      site + "/dashboard/notes/3f0c7d1e-1111-4222-8333-444455556666/2",
    ),
  ).toBe(site + "/dashboard/notes/[id]/[id]");
  expect(pageAddress(site + "/dashboard/theories/MTE%202205")).toBe(
    site + "/dashboard/theories/[id]",
  );
});

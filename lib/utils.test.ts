import { expect, it } from "vitest";
import { cn } from "./utils";

it("keeps our text sizes beside a text colour", () => {
  expect(cn("text-section", "text-ink")).toBe("text-section text-ink");
  expect(cn("text-title", "text-base")).toBe("text-base");
});

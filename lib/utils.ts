import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Our own text sizes. Without this they look like colours to the merge, and
// "text-section text-ink" would lose its size.
const twMerge = extendTailwindMerge({
  extend: { classGroups: { "font-size": [{ text: ["title", "section"] }] } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

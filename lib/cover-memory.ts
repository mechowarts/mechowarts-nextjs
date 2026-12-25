import type { CoverStyle } from "./report-cover";

export type CoverMemory = {
  name?: string;
  group?: string;
  style?: Partial<CoverStyle>;
  /** The last number they made a cover for, by course and kind. */
  numbers?: Record<string, string>;
};

const key = (roll: string) => "report-cover-" + roll;

/** What this browser remembers for one student. It never leaves the device. */
export function readCoverMemory(roll: string): CoverMemory {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key(roll)) ?? "{}");
    if (!saved || typeof saved !== "object") return {};
    const { name, group, style, numbers } = saved as Record<string, unknown>;
    return {
      name: typeof name === "string" ? name : undefined,
      group: typeof group === "string" ? group : undefined,
      style:
        style && typeof style === "object"
          ? Object.fromEntries(
              Object.entries(style).filter(([, on]) => typeof on === "boolean"),
            )
          : undefined,
      numbers:
        numbers && typeof numbers === "object"
          ? Object.fromEntries(
              Object.entries(numbers).filter(([, n]) => typeof n === "string"),
            )
          : undefined,
    };
  } catch {
    return {};
  }
}

export function saveCoverMemory(roll: string, memory: CoverMemory) {
  try {
    localStorage.setItem(key(roll), JSON.stringify(memory));
  } catch {
    // Private windows can refuse. The cover still works.
  }
}

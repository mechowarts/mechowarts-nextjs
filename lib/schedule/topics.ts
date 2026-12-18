export const statuses = [
  "Not started",
  "Planned",
  "In progress",
  "Taught",
  "Needs review",
  "Skipped",
] as const;
export type TopicStatus = (typeof statuses)[number];
export interface Chapter {
  title: string;
  topics: { key: string; text: string }[];
}
export const levels = ["1-1", "1-2", "2-1", "2-2", "3-1", "3-2", "4-1", "4-2"];
export function visibleLevel(current: string, requested?: string) {
  return requested &&
    levels.includes(requested) &&
    Math.abs(levels.indexOf(requested) - levels.indexOf(current)) === 1
    ? requested
    : current;
}

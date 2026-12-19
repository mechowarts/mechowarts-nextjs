export const statuses = [
  "Planned",
  "In progress",
  "Taught",
  "Needs review",
  "Skipped",
] as const;
export type TopicStatus = (typeof statuses)[number];

type ClassTopic = {
  courseId: string;
  topicKey: string;
  teacherId: string | null;
  status: string;
};

export function mergeClassProgress(
  manual: ClassTopic[],
  coverage: { courseId: string; keys: string[] }[],
) {
  const merged = new Map(
    manual.map((row) => [row.courseId + ":" + row.topicKey, row]),
  );
  for (const slide of coverage) {
    for (const topicKey of slide.keys) {
      const key = slide.courseId + ":" + topicKey;
      merged.set(key, {
        courseId: slide.courseId,
        topicKey,
        teacherId: merged.get(key)?.teacherId ?? null,
        status: "Taught",
      });
    }
  }
  return [...merged.values()];
}
export interface Chapter {
  title: string;
  topics: {
    key: string;
    text: string;
    original?: string;
    separator?: string;
  }[];
}
export const levels = ["1-1", "1-2", "2-1", "2-2", "3-1", "3-2", "4-1", "4-2"];
export function visibleLevel(current: string, requested?: string) {
  return requested &&
    levels.includes(requested) &&
    Math.abs(levels.indexOf(requested) - levels.indexOf(current)) === 1
    ? requested
    : current;
}
export type TopicStudyStatus = "Studying" | "Learned";
export type TopicStudy = ReadonlyMap<string, TopicStudyStatus>;
export function topicStudySummary(keys: string[], study: TopicStudy) {
  let learned = 0,
    studying = 0;
  for (const key of new Set(keys)) {
    const status = study.get(key);
    if (status === "Learned") learned++;
    if (status === "Studying") studying++;
  }
  return { learned, studying };
}

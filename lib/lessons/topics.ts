import { courseHref } from "@/lib/schedule/machines";
import type { Chapter } from "@/lib/schedule/topics";
import type { SemesterData } from "@/lib/schedule/types";
import { lessonsOf, STEPS, type RecordedLesson, type Step } from "./lessons";

type Steps = ReadonlyMap<string, Step[]>;

const plain = (text: string) =>
  text.replace(/\s+/g, " ").trim().replace(/\.$/, "").toLowerCase();

export const finishedLesson = (steps: Steps, { id }: RecordedLesson) =>
  steps.get(id)?.length === STEPS.length;

/**
 * The lessons about each topic of a syllabus, by the key of the topic. Lessons
 * name their topics in the words of the syllabus. Where a missing full stop
 * joined two topics, the name is only a part of the longer one.
 */
export function lessonsByTopic(course: string, chapters: Chapter[]) {
  const topics = chapters.flatMap((chapter) =>
    chapter.topics.map(({ key, text }) => ({ key, words: plain(text) })),
  );
  const about = new Map<string, Set<RecordedLesson>>();
  for (const lesson of lessonsOf(course))
    for (const name of lesson.topics.map(plain)) {
      const same = topics.filter(({ words }) => words === name);
      for (const { key } of same.length
        ? same
        : topics.filter(({ words }) => words.includes(name)))
        about.set(key, (about.get(key) ?? new Set()).add(lesson));
    }
  return about;
}

/** The topics a student knows once this lesson and all others on them are done. */
export function topicsLearned(
  lesson: RecordedLesson,
  chapters: Chapter[],
  steps: Steps,
) {
  const about = lessonsByTopic(lesson.course, chapters);
  return chapters
    .flatMap((chapter) => chapter.topics)
    .filter(({ key }) => {
      const all = about.get(key);
      return (
        all?.has(lesson) && [...all].every((one) => finishedLesson(steps, one))
      );
    });
}

/**
 * Where a student can learn a topic: the first lesson about it that is not
 * finished, else its slide, else its place in the syllabus.
 */
export function whereToLearn(
  course: SemesterData["courses"][number],
  key: string,
  steps: Steps,
) {
  const href = courseHref(course);
  const about = lessonsByTopic(course.code, course.chapters ?? []).get(key);
  const lesson = [...(about ?? [])].find((one) => !finishedLesson(steps, one));
  if (lesson) return href + "&lesson=" + lesson.id;
  const slide = course.teachers
    .flatMap((teacher) => teacher.slides ?? [])
    .find(({ topicKeys }) => topicKeys.includes(key));
  return href + (slide ? "&slide=" + slide.id : "&topic=" + key);
}

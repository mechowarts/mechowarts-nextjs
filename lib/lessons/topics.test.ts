import { expect, it } from "vitest";
import { splitSyllabus } from "@/lib/schedule/syllabus";
import { lessonsOf, STEPS, type RecordedLesson } from "./lessons";
import {
  askedInTests,
  lessonsByTopic,
  lessonsLeft,
  topicsLearned,
  whereToLearn,
} from "./topics";

const course = "EEE 2287";
const about = (topic: string) =>
  lessonsOf(course).filter(({ topics }) =>
    topics.some((name) => name.toLowerCase() === topic),
  );
const done = (lessons: RecordedLesson[]) =>
  new Map(lessons.map(({ id }) => [id, [...STEPS]]));
const chapters = splitSyllabus(
  "Brushed DC motor: Definition, equivalent circuit, axis of motion. " +
    "Special motors: linear induction motor synchronous motors: operation of alternator.",
);
const names = (lesson: RecordedLesson, finished: RecordedLesson[]) =>
  topicsLearned(lesson, chapters, done(finished)).map(({ text }) => text);

it("learns a topic with the last lesson about it", () => {
  const all = about("equivalent circuit");
  expect(all.length).toBeGreaterThan(1);
  expect(names(all[0], all.slice(1))).not.toContain("Equivalent circuit");
  expect(names(all[0], all)).toContain("Equivalent circuit");
  // Only topics of this lesson, although others are finished too.
  const [other] = about("definition").filter((one) => !all.includes(one));
  if (other) expect(names(other, all)).not.toContain("Equivalent circuit");
});

it("says how many lessons the nearest topic still needs", () => {
  const all = about("equivalent circuit");
  const left = (finished: RecordedLesson[], known?: Set<string>) =>
    lessonsLeft(all[0], chapters, done(finished), known);
  expect(left([all[0]])).toEqual({
    topic: expect.any(String),
    lessons: expect.any(Number),
  });
  const { topic, lessons } = left(all.slice(0, -1))!;
  expect([topic, lessons]).toEqual(["Equivalent circuit", 1]);
  expect(left(all)).toBeUndefined();
  // Ticked by hand, so nothing is missing.
  const keys = chapters[0].topics.map(({ key }) => key);
  expect(left([all[0]], new Set(keys))).toBeUndefined();
});

it("knows two topics that a missing full stop made one", () => {
  const motor = about("linear induction motor");
  const alternator = about("operation of alternator");
  const [last] = motor;
  expect(names(last, motor)).toEqual([]);
  expect(names(last, [...motor, ...alternator])[0]).toMatch(
    /^Linear induction motor synchronous/,
  );
});

it("finds a lesson for most topics of the courses that have them", () => {
  const topics = lessonsByTopic(course, chapters);
  const [definition, , axis] = chapters[0].topics;
  expect(topics.get(definition.key)?.size).toBeGreaterThan(0);
  expect(topics.get(axis.key)).toBeUndefined();
});

it("sends a student to a lesson, then a slide, then the syllabus", () => {
  const [definition, , axis] = chapters[0].topics;
  const row = {
    id: "c",
    code: course,
    title: "Drives",
    type: "theory" as const,
    chapters,
    teachers: [
      {
        id: "t",
        courseId: "c",
        teacherName: "A. Karim",
        slides: [
          {
            id: "s1",
            title: "Week 1",
            driveUrl: "",
            topicKeys: [definition.key],
          },
        ],
      },
    ],
  };
  const page = "/dashboard/theories?course=EEE%202287";
  const asked = (lesson: RecordedLesson) => !!lesson.past?.test.length;
  const every = [...lessonsByTopic(course, chapters).get(definition.key)!];
  // What class tests ask for comes first.
  const lessons = every.filter(asked).concat(every.filter((l) => !asked(l)));
  const learn = (key: string, finished: RecordedLesson[] = []) =>
    whereToLearn(row, key, done(finished));
  expect(learn(definition.key)).toBe(page + "&lesson=" + lessons[0].id);
  expect(learn(definition.key, lessons)).toBe(page + "&slide=s1");
  expect(learn(axis.key)).toBe(page + "&topic=" + axis.key);

  const inTests = (finished: RecordedLesson[]) =>
    askedInTests(row, chapters[0].topics[1].key, done(finished));
  const circuits = about("equivalent circuit");
  expect(circuits.some(asked)).toBe(true);
  expect(inTests([])).toBe(true);
  expect(inTests(circuits.filter(asked))).toBe(false);
});

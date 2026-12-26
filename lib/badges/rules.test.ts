import { describe, expect, it } from "vitest";
import { splitSyllabus } from "@/lib/schedule/syllabus";
import { badges, type BadgeId } from "./list";
import { earnedBadges, noRecords, type Records } from "./rules";

const keysOf = (syllabus: string) =>
  splitSyllabus(syllabus).flatMap(({ topics }) => topics.map(({ key }) => key));
const motion = { id: "a", semesterId: "1-1", syllabus: "Motion: speed, force" };
const light = { id: "b", semesterId: "1-1", syllabus: "Light: lens, mirror" };
const blank = { id: "c", semesterId: "1-1", syllabus: null };
const next = { id: "d", semesterId: "1-2", syllabus: "Heat: work" };

const learn = (
  { id, syllabus }: typeof motion,
  count = Infinity,
  earnedOn = "2026-10-14",
) =>
  keysOf(syllabus)
    .slice(0, count)
    .map((topicKey) => ({ courseId: id, topicKey, earnedOn }));
const entry = { questions: 9, answered: 0, marks: 0, place: null };
const testDay = {
  courseId: "a",
  topicKeys: keysOf(motion.syllabus),
  day: "2026-10-15",
};

const given = (records: Partial<Records>) =>
  earnedBadges({ ...noRecords, ...records });

const cases: Record<BadgeId, [before: Partial<Records>, after: object]> = {
  "first-fit": [{}, { learned: learn(motion, 1) }],
  "part-complete": [
    { theories: [motion], learned: learn(motion, 1) },
    { learned: learn(motion) },
  ],
  "full-assembly": [
    {
      theories: [motion, light, next],
      learned: [...learn(motion), ...learn(light, 1)],
    },
    { learned: [...learn(motion), ...learn(light)] },
  ],
  "ready-early": [
    {
      theories: [motion],
      tests: [testDay],
      learned: [
        ...learn(motion, 1),
        ...learn(motion, 2, "2026-10-15").slice(1),
      ],
    },
    { learned: learn(motion) },
  ],
  "ten-hours": [{ minutes: 599 }, { minutes: 600 }],
  "hundred-hours": [{ minutes: 5999 }, { minutes: 6000 }],
  "ten-steady-weeks": [{ steadyWeeks: 9 }, { steadyWeeks: 10 }],
  contender: [
    { entries: [{ ...entry, answered: 4 }] },
    { entries: [{ ...entry, answered: 5 }] },
  ],
  "full-marks": [
    { entries: [{ ...entry, marks: 8 }] },
    { entries: [{ ...entry, marks: 9 }] },
  ],
  champion: [
    { entries: [{ ...entry, place: 2 }] },
    { entries: [{ ...entry, place: 1 }] },
  ],
  titanium: [{ tier: 2 }, { tier: 3 }],
  inspector: [{ checked: 24 }, { checked: 25 }],
};

it.each(badges.map(({ id, name }) => [name, id] as const))(
  "gives %s at its condition and not just before",
  (_, id) => {
    const [before, after] = cases[id];
    expect(given(before)).not.toContain(id);
    expect(given({ ...before, ...after })).toContain(id);
  },
);

it("gives nothing for no records", () => {
  expect(given({})).toEqual([]);
});

describe("without topics", () => {
  it("gives nothing for a theory, and leaves its semester open", () => {
    expect(given({ theories: [blank] })).toEqual([]);
    const learned = [...learn(motion), ...learn(light)];
    expect(given({ theories: [motion, light, blank], learned })).toEqual([
      "first-fit",
      "part-complete",
    ]);
  });

  it("gives nothing for a test, also when its topics left the syllabus", () => {
    for (const topicKeys of [[], ["gone-0"]])
      expect(
        given({
          theories: [motion],
          learned: learn(motion),
          tests: [{ ...testDay, topicKeys }],
        }),
      ).not.toContain("ready-early");
  });
});

it("keeps the topics of two courses apart", () => {
  // The same words in two courses have the same key.
  const twin = { ...motion, id: "e", semesterId: "1-2" };
  const records = { theories: [twin], learned: learn(motion) };
  expect(given(records)).toEqual(["first-fit"]);
});

it("does not add two championships together", () => {
  const half = { ...entry, answered: 3, marks: 5 };
  expect(given({ entries: [half, half] })).toEqual([]);
});

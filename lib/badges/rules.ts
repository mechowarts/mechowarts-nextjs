import { TIERS } from "@/lib/leagues/rules";
import { splitSyllabus } from "@/lib/schedule/syllabus";
import { badges, type BadgeId } from "./list";

/** What the badges are given for. Days are in Dhaka. */
export type Records = {
  learned: { courseId: string; topicKey: string; earnedOn: string }[];
  /** Every theory of each semester the student learned something in. */
  theories: { id: string; semesterId: string; syllabus: string | null }[];
  /** Confirmed class tests the student can see. */
  tests: { courseId: string; topicKeys: string[]; day: string | null }[];
  /** All focus time, without the daily limit on XP. */
  minutes: number;
  steadyWeeks: number;
  /** Their marked championships. */
  entries: {
    questions: number;
    answered: number;
    marks: number | null;
    place: number | null;
  }[];
  /** The highest league they reached. */
  tier: number;
  checked: number;
};

export const noRecords: Records = {
  learned: [],
  theories: [],
  tests: [],
  minutes: 0,
  steadyWeeks: 0,
  entries: [],
  tier: 1,
  checked: 0,
};

type Topic = { key: string; day?: string };
/** Without topics there is nothing to learn, so that is never enough. */
const allLearned = (topics: Topic[], before = "9999") =>
  topics.length > 0 && topics.every(({ day }) => day && day < before);

export function earnedBadges(records: Records): BadgeId[] {
  const { learned, tests, entries } = records;
  const days = new Map(
    learned.map((topic) => [topic.courseId + topic.topicKey, topic.earnedOn]),
  );
  const theories = records.theories.map(({ id, semesterId, syllabus }) => ({
    id,
    semesterId,
    topics: splitSyllabus(syllabus).flatMap(({ topics }) =>
      topics.map(({ key }): Topic => ({ key, day: days.get(id + key) })),
    ),
  }));
  /** Leaves out topics that were taken off the syllabus since. */
  const testTopics = ({ courseId, topicKeys }: Records["tests"][number]) =>
    theories
      .find(({ id }) => id === courseId)
      ?.topics.filter(({ key }) => topicKeys.includes(key)) ?? [];

  const earned: Record<BadgeId, boolean> = {
    "first-fit": learned.length > 0,
    "part-complete": theories.some(({ topics }) => allLearned(topics)),
    "full-assembly": theories.some(({ semesterId }) =>
      theories.every(
        (other) => other.semesterId !== semesterId || allLearned(other.topics),
      ),
    ),
    "ready-early": tests.some(
      (test) => test.day && allLearned(testTopics(test), test.day),
    ),
    "ten-hours": records.minutes >= 10 * 60,
    "hundred-hours": records.minutes >= 100 * 60,
    "ten-steady-weeks": records.steadyWeeks >= 10,
    contender: entries.some((e) => e.answered * 2 >= e.questions),
    "full-marks": entries.some((e) => e.marks === e.questions),
    champion: entries.some((e) => e.place === 1),
    titanium: records.tier >= TIERS.length,
    inspector: records.checked >= 25,
  };
  return badges.map(({ id }) => id).filter((id) => earned[id]);
}

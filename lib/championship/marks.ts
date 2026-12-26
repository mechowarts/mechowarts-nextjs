import { isRight, type Key } from "@/lib/questions/marking";

export const TAKING_PART_XP = 200;
export const ANSWERS_XP = 800;
export const PLACES_XP = [500, 300, 200];
/** Places need this many players, so nobody wins against an empty room. */
export const FEWEST_PLAYERS = 5;

type MarkedQuestion = Key & { id: string; everyoneRight: boolean };
type Entry = { roll: string; answers: Record<string, string> };

/** Whether one question of the paper earns its mark. */
export const hasMark = (
  question: MarkedQuestion,
  answers: Record<string, string>,
) =>
  question.everyoneRight ||
  isRight(question, answers[question.id] ?? null) === true;

/** A player answered something. Only starting does not count. */
export const isPlayer = ({ answers }: Pick<Entry, "answers">) =>
  Object.keys(answers).length > 0;

/**
 * Marks everyone, and works out places and XP. Equal marks share a place, and
 * speed never matters.
 */
export function markEntries(questions: MarkedQuestion[], entries: Entry[]) {
  const marked = entries.map(({ roll, answers }) => {
    const plays = isPlayer({ answers });
    return {
      roll,
      plays,
      answered: questions.filter(({ id }) => answers[id]).length,
      // A mark that everyone gets is for those who played.
      marks: plays
        ? questions.filter((question) => hasMark(question, answers)).length
        : 0,
    };
  });
  const players = marked.filter(({ plays }) => plays);
  return marked.map(({ roll, plays, answered, marks }) => {
    const place =
      plays && marks && players.length >= FEWEST_PLAYERS
        ? 1 + players.filter((other) => other.marks > marks).length
        : null;
    const xp =
      (answered * 2 >= questions.length ? TAKING_PART_XP : 0) +
      Math.round((ANSWERS_XP * marks) / questions.length) +
      (place ? (PLACES_XP[place - 1] ?? 0) : 0);
    return { roll, marks, place, xp };
  });
}

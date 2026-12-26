import curriculum from "@/data/curriculum.json";
import { formulaIssue } from "@/lib/questions/formulas";
import { splitSyllabus } from "@/lib/schedule/syllabus";
import { shapesOf, type Draw } from "./draw";
import { plays } from "./plays";
import { isRight, randomFrom } from "./tasks";
import type { Lesson, Play, Stage, Values } from "./types";

/** A lesson is short: about two to three minutes. */
const WORDS = [180, 500];
/** One idea in a line, and it has to fit under the drawing on a phone. */
const LONGEST_LINE = 190;

const parts = (draw: Draw) =>
  new Set(shapesOf(draw).flatMap(({ part }) => part?.split(" ") ?? []));

function cueIssue(stages: Record<string, Stage>, cue: string) {
  const [name, rest] = cue.split(":");
  const stage = stages[name];
  if (!stage) return `nothing on the stage is called ${name}`;
  if (rest === undefined) return;
  if ("draw" in stage) {
    const known = parts(stage.draw);
    const missing = rest.split(",").filter((part) => !known.has(part));
    return missing.length ? `${name} has no part ${missing}` : undefined;
  }
  const rows =
    "rows" in stage
      ? stage.rows.length
      : "steps" in stage
        ? stage.steps.length
        : stage.points.length;
  if (!/^\d+$/.test(rest) || Number(rest) > rows)
    return `${name} has ${rows} rows, not ${rest}`;
}

/** Words that leave the sheet or lie on each other. Widths are a guess. */
function layoutIssues(name: string, draw: Draw): string[] {
  const found: string[] = [];
  const words = shapesOf(draw).flatMap((shape) => {
    if (!("text" in shape)) return [];
    const size = shape.small ? 26 : 30;
    // Small letters are narrower, and _ ^ { } are not drawn.
    const small = [...shape.text.matchAll(/[_^](\{[^}]*\}|.)/g)].reduce(
      (sum, [, part]) => sum + part.replace(/[{}]/g, "").length,
      0,
    );
    const all = shape.text.replace(/[_^{}]/g, "").length;
    const width = (all - small + small * 0.8) * size * 0.5;
    const left =
      shape.at === "end"
        ? shape.x - width
        : shape.at === "middle"
          ? shape.x - width / 2
          : shape.x;
    return [{ ...shape, left, right: left + width, high: size * 0.4 }];
  });
  for (const [i, one] of words.entries()) {
    if (
      one.left < -6 ||
      one.right > 686 ||
      one.y - one.high < -14 ||
      one.y + one.high > 420
    )
      found.push(`${name}: "${one.text}" leaves the sheet`);
    for (const other of words.slice(i + 1))
      if (
        // Those that come and go may take turns in one place.
        !one.only &&
        !other.only &&
        one.left < other.right - 4 &&
        other.left < one.right - 4 &&
        Math.abs(one.y - other.y) < one.high + other.high - 4
      )
        found.push(`${name}: "${one.text}" lies on "${other.text}"`);
  }
  return found;
}

/** Tries the sliders, coarsely, until a goal is reached. */
function reachable({ knobs, goals }: Play) {
  const open = new Set(goals.map((_, i) => i));
  const values: Values = {};
  const steps = Math.floor(400_000 ** (1 / knobs.length));
  const turn = (k: number) => {
    if (!open.size) return;
    if (k === knobs.length) {
      for (const goal of open) if (goals[goal].done(values)) open.delete(goal);
      return;
    }
    const { id, from, to, step } = knobs[k];
    const count = Math.round((to - from) / step);
    const jump = Math.max(1, Math.ceil(count / steps));
    for (let i = 0; i <= count; i += jump) {
      values[id] = Number((from + i * step).toFixed(6));
      turn(k + 1);
    }
  };
  turn(0);
  return open.size === 0;
}

/** Everything that is wrong with a lesson, in words. */
export function issuesOf(lesson: Lesson): string[] {
  const found: string[] = [];
  const texts: string[] = [lesson.asked];
  const { stages = {}, scenes, practice, written = [], viva = [] } = lesson;

  const course = curriculum.find(({ code }) => code === lesson.course);
  if (!course) found.push(`no course ${lesson.course}`);
  else if (course.type === "theory") {
    const topics = splitSyllabus(course.syllabus).flatMap(({ topics }) =>
      topics.map(({ text }) => text),
    );
    for (const topic of lesson.topics)
      if (
        !topics.some((one) => one.toLowerCase().includes(topic.toLowerCase()))
      )
        found.push(`the syllabus has no topic ${topic}`);
  }
  if (!lesson.topics.length) found.push("no topics");
  // Going over it again plays from there to the end of the file.
  if (scenes.at(-1)?.id !== lesson.recap)
    found.push("the last scene has to be the one to remember it by");

  const lines = scenes.flatMap((scene) => scene.lines);
  const words = lines.reduce(
    (sum, { say }) => sum + say.split(/\s+/).length,
    0,
  );
  if (words < WORDS[0] || words > WORDS[1])
    found.push(`${words} words, instead of ${WORDS.join(" to ")}`);
  for (const { say, text, cue, formula } of lines) {
    if (say.length > LONGEST_LINE) found.push(`too long: ${say}`);
    const odd = say.match(/[^A-Za-z ,.?!'’:;-]/g);
    if (odd) found.push(`write ${odd.join(" ")} in words: ${say}`);
    texts.push(text ?? say, ...(formula ? [`$${formula}$`] : []));
    if (lesson.stages) {
      const issue = cue ? cueIssue(stages, cue) : "no cue";
      if (issue) found.push(`${issue}: ${say}`);
    }
  }
  for (const { stop } of scenes) {
    if (!stop) continue;
    texts.push(stop.question, stop.because, ...stop.choices);
    if (!stop.choices[stop.answer]) found.push("a stop has no answer");
  }
  if (!scenes.some(({ stop }) => stop)) found.push("it never stops to ask");
  for (const [name, stage] of Object.entries(stages))
    if ("draw" in stage) found.push(...layoutIssues(name, stage.draw));
    else if ("rows" in stage) {
      texts.push(...stage.head, ...stage.rows.flat());
      if (stage.rows.some((row) => row.length !== stage.head.length))
        found.push("a table has rows of a different length");
    } else if ("steps" in stage) texts.push(...stage.steps);
    else if ("points" in stage) texts.push(...stage.points);

  // Many seeds, because the numbers differ each time.
  for (let seed = 1; seed <= 25; seed++) {
    for (const task of practice?.(randomFrom(seed)) ?? []) {
      texts.push(task.ask, task.why);
      if (task.kind === "number") {
        if (!Number.isFinite(task.answer)) found.push(`no number: ${task.ask}`);
        if (task.unit) texts.push(task.unit);
        continue;
      }
      const shown = task.kind === "choice" ? task.choices : task.items;
      texts.push(...shown, ...(task.kind === "sort" ? task.bins : []));
      if (new Set(shown).size !== shown.length)
        found.push(`the same choice twice: ${task.ask}`);
      const right =
        task.kind === "order"
          ? task.answer.map((_, place) => task.answer.indexOf(place))
          : task.answer;
      if (!isRight(task, right)) found.push(`no right answer: ${task.ask}`);
    }
    for (const make of written) {
      const { ask, guide, figure } = make(randomFrom(seed));
      if (figure) found.push(...layoutIssues("figure", figure.draw));
      texts.push(ask, ...guide.map(([, text]) => text));
      if (!guide.length) found.push(`nothing earns marks: ${ask}`);
    }
  }
  for (const { ask, say } of viva) texts.push(ask, say);

  if (course?.type === "lab" && !viva.length) found.push("no viva questions");
  for (const id of Object.values(lesson.past ?? {}).flat())
    if (!/^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/.test(id))
      found.push(`${id} is not the whole id of a question`);

  const play = plays[lesson.id];
  if (play) {
    const start = Object.fromEntries(
      play.knobs.map((knob) => [knob.id, knob.start]),
    );
    if (play.goals[0].done(start)) found.push("its play starts finished");
    if (!reachable(play)) found.push("a goal of its play can't be reached");
    for (const end of ["from", "start", "to"] as const)
      found.push(
        ...layoutIssues(
          `play at ${end}`,
          play.show(
            Object.fromEntries(play.knobs.map((knob) => [knob.id, knob[end]])),
          ).draw,
        ),
      );
    texts.push(...play.goals.flatMap(({ ask, hint }) => [ask, hint]));
  }

  for (const text of new Set(texts)) {
    const issue = formulaIssue(text);
    if (issue) found.push(`${issue} (${text.slice(0, 60)})`);
    if (/NaN|undefined|Infinity/.test(text)) found.push(`broken: ${text}`);
  }
  return [...new Set(found)];
}

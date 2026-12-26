import { Check, ChevronDown } from "lucide-react";
import ListRow from "@/components/shared/list-row";
import { chapters } from "@/data/lessons/chapters";
import { loadSteps, rollOf } from "@/lib/lessons/data";
import {
  lessonsOf,
  STEPS,
  type RecordedLesson,
  type Step,
} from "@/lib/lessons/lessons";
import { dueLessons } from "@/lib/lessons/reviews";
import type { ScheduleAccess } from "@/lib/schedule/access";

/** More than this at once looks like a debt. */
const AGAIN = 3;

/** The lessons of a course, in the order of its syllabus. */
export default async function LessonList({
  access,
  course,
  href,
}: {
  access: ScheduleAccess;
  course: string;
  /** The page of the course, which every lesson adds its name to. */
  href: string;
}) {
  const lessons = lessonsOf(course);
  if (!lessons.length) return null;
  const [steps, due] = await Promise.all([
    loadSteps(access),
    dueLessons(rollOf(access)),
  ]);
  return (
    <>
      <AgainRows
        lessons={due
          .map(({ lesson }) => lesson)
          .filter((lesson) => lesson.course === course)}
        href={href}
      />
      <LessonRows lessons={lessons} steps={steps} href={href} />
    </>
  );
}

/** Finished lessons that came back, so that they last until the exam. */
export function AgainRows({
  lessons,
  href,
}: {
  lessons: RecordedLesson[];
  href: string;
}) {
  if (!lessons.length) return null;
  const more = lessons.length - AGAIN;
  return (
    <section
      aria-label="To go over again"
      data-guide="again"
      className="flex flex-col gap-3"
    >
      <div>
        <h2 className="text-section">To go over again</h2>
        <p className="text-muted-foreground text-sm">
          The short version and two questions, so that it lasts until the exam.
        </p>
      </div>
      <ul className="border-line divide-line divide-y border-y">
        {lessons.slice(0, AGAIN).map((lesson) => (
          <ListRow
            key={lesson.id}
            href={href + "&lesson=" + lesson.id + "&again=1"}
            title={lesson.title}
            detail={lesson.topics.join(" · ")}
            aside="1 min"
          />
        ))}
      </ul>
      {more > 0 && (
        <p className="text-muted-foreground text-sm">{more} more after these</p>
      )}
    </section>
  );
}

export function LessonRows({
  lessons,
  steps,
  href,
}: {
  lessons: RecordedLesson[];
  /** What the student has finished, by lesson. */
  steps: Map<string, Step[]>;
  href: string;
}) {
  const done = ({ id }: RecordedLesson) => steps.get(id)?.length ?? 0;
  const finished = (those: RecordedLesson[]) =>
    those.filter((lesson) => done(lesson) === STEPS.length).length;
  const next = lessons.find((lesson) => done(lesson) < STEPS.length);

  const groups: { title?: string; lessons: RecordedLesson[] }[] = [];
  for (const lesson of lessons) {
    const title = chapters[lesson.id];
    if (title || !groups.length) groups.push({ title, lessons: [] });
    groups.at(-1)!.lessons.push(lesson);
  }

  const list = (those: RecordedLesson[]) => (
    <ul className="border-line divide-line divide-y border-y">
      {those.map((lesson) => (
        <ListRow
          key={lesson.id}
          guide="lesson"
          href={href + "&lesson=" + lesson.id}
          title={lesson.title}
          detail={[
            // Worth knowing before a class test: this one can wait. It comes
            // first, because a phone cuts off long topics.
            lesson.past && !lesson.past.test.length && "Only finals ask it",
            ...lesson.topics,
          ]
            .filter(Boolean)
            .join(" · ")}
          aside={
            done(lesson) === STEPS.length ? (
              <span className="flex items-center gap-1.5">
                <Check aria-hidden className="size-4" /> Done
              </span>
            ) : done(lesson) ? (
              `${done(lesson)} of ${STEPS.length} steps`
            ) : (
              Math.max(1, Math.round(lesson.track.seconds / 60)) + " min"
            )
          }
        />
      ))}
    </ul>
  );

  return (
    <section aria-label="Lessons" className="flex flex-col gap-3">
      <h2 className="text-section flex items-baseline gap-2">
        Lessons
        <span className="text-muted-foreground text-sm font-normal tabular-nums">
          {finished(lessons)} of {lessons.length} done
        </span>
      </h2>
      {groups.length === 1 ? (
        list(lessons)
      ) : (
        <div className="border-line border-t">
          {groups.map((group) => (
            <details
              key={group.title}
              // The rest is one tap away, and the slides stay in reach.
              open={!!next && group.lessons.includes(next)}
              className="group border-line border-b"
            >
              <summary className="hover:bg-muted flex min-h-14 cursor-pointer list-none items-center gap-3 text-base font-semibold lg:px-2 [&::-webkit-details-marker]:hidden">
                <ChevronDown
                  aria-hidden
                  className="size-4 shrink-0 -rotate-90 transition-transform group-open:rotate-0 motion-reduce:transition-none"
                />
                <span className="min-w-0 flex-1 py-3">{group.title}</span>
                <span className="text-muted-foreground shrink-0 text-sm font-normal tabular-nums">
                  {finished(group.lessons)
                    ? `${finished(group.lessons)} of ${group.lessons.length} done`
                    : group.lessons.length +
                      (group.lessons.length === 1 ? " lesson" : " lessons")}
                </span>
              </summary>
              <div className="-mb-px pl-4 lg:pl-7">{list(group.lessons)}</div>
            </details>
          ))}
        </div>
      )}
    </section>
  );
}

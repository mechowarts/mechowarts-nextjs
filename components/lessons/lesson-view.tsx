import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PageHeader from "@/components/shared/page-header";
import { clock } from "@/lib/clock";
import {
  lessonQuestions,
  loadSteps,
  paperSeed,
  readyLesson,
  readyReview,
  rollOf,
} from "@/lib/lessons/data";
import { lessonsOf, type RecordedLesson } from "@/lib/lessons/lessons";
import { dueLessons } from "@/lib/lessons/reviews";
import { finishedLesson } from "@/lib/lessons/topics";
import type { ScheduleAccess } from "@/lib/schedule/access";
import { todayInDhaka } from "@/lib/schedule/dates";
import KeepOpen from "./keep-open";
import LessonPlan from "./lesson-plan";
import LessonReview from "./lesson-review";
import PastQuestions from "./past-questions";

type Props = {
  access: ScheduleAccess;
  lesson: RecordedLesson;
  back: string;
  backTo: string;
};

/** One lesson of a course, or a minute of it when it came back. */
export default async function LessonView({
  again,
  ...props
}: Props & {
  /** Opened to go over it again. Counts only while it is due. */
  again: boolean;
}) {
  if (!again) return <WholeLesson {...props} />;
  const { access, lesson, back } = props;
  const due = await dueLessons(rollOf(access));
  return (
    <KeepOpen key={lesson.id}>
      {due.some((one) => one.lesson.id === lesson.id) ? (
        <>
          <Top
            {...props}
            detail="First the short version, then two questions."
          />
          <LessonReview lesson={readyReview(lesson)} back={back} />
        </>
      ) : (
        <WholeLesson {...props} />
      )}
    </KeepOpen>
  );
}

function Top({ lesson, back, backTo, detail }: Props & { detail: string }) {
  return (
    <div className="grid gap-4">
      <Link href={back} className="section-link w-fit">
        <ArrowLeft aria-hidden className="size-4" />
        {backTo}
      </Link>
      <PageHeader
        eyebrow={lesson.topics.join(" · ")}
        title={lesson.title}
        detail={detail}
      />
    </div>
  );
}

async function WholeLesson(props: Props) {
  const { access, lesson, back } = props;
  const { test = [], final = [] } = lesson.past ?? {};
  const [steps, questions] = await Promise.all([
    loadSteps(access),
    test.length + final.length
      ? lessonQuestions(access, [...test, ...final])
      : [],
  ]);
  const those = (ids: string[]) =>
    questions.filter(({ id }) => ids.includes(id));
  const all = lessonsOf(lesson.course);
  const next = all
    .slice(all.findIndex(({ id }) => id === lesson.id) + 1)
    .find((one) => !finishedLesson(steps, one));
  const paper = paperSeed(rollOf(access), lesson.id, todayInDhaka(clock()));
  return (
    <>
      <Top {...props} detail={lesson.asked} />
      <LessonPlan
        key={lesson.id}
        lesson={readyLesson(lesson, undefined, paper)}
        done={steps.get(lesson.id) ?? []}
        back={back}
        next={next && { href: back + "&lesson=" + next.id, title: next.title }}
        past={
          questions.length ? (
            <PastQuestions test={those(test)} final={those(final)} />
          ) : undefined
        }
      />
    </>
  );
}

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PageHeader from "@/components/shared/page-header";
import { lessonQuestions, loadSteps, readyLesson } from "@/lib/lessons/data";
import type { RecordedLesson } from "@/lib/lessons/lessons";
import type { ScheduleAccess } from "@/lib/schedule/access";
import LessonPlan from "./lesson-plan";
import PastQuestions from "./past-questions";

/** One lesson of a course. */
export default async function LessonView({
  access,
  lesson,
  back,
  backTo,
}: {
  access: ScheduleAccess;
  lesson: RecordedLesson;
  back: string;
  backTo: string;
}) {
  const { test = [], final = [] } = lesson.past ?? {};
  const [steps, questions] = await Promise.all([
    loadSteps(access),
    test.length + final.length
      ? lessonQuestions(access, [...test, ...final])
      : [],
  ]);
  const those = (ids: string[]) =>
    questions.filter(({ id }) => ids.includes(id));
  return (
    <>
      <div className="grid gap-4">
        <Link href={back} className="section-link w-fit">
          <ArrowLeft aria-hidden className="size-4" />
          {backTo}
        </Link>
        <PageHeader
          eyebrow={lesson.topics.join(" · ")}
          title={lesson.title}
          detail={lesson.asked}
        />
      </div>
      <LessonPlan
        key={lesson.id}
        lesson={readyLesson(lesson)}
        done={steps.get(lesson.id) ?? []}
        past={
          questions.length ? (
            <PastQuestions test={those(test)} final={those(final)} />
          ) : undefined
        }
      />
    </>
  );
}

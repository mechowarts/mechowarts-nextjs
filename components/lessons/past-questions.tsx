import { Check } from "lucide-react";
import Gist from "@/app/dashboard/questions/gist";
import type { LessonQuestion } from "@/lib/lessons/data";
import { examsOf } from "@/lib/questions/marking";

type Exam = "ct" | "final";

/** Where a question of one kind of exam was asked, and what it was worth. */
const about = ({ papers, marks }: LessonQuestion, exam: Exam) =>
  [
    examsOf({ papers })
      .filter((paper) => paper.exam === exam)
      .map(({ year, part }) =>
        exam === "ct" ? `${part}, ${year}` : `${year}, question ${part}`,
      )
      .join("; "),
    marks && (marks === 1 ? "1 mark" : marks + " marks"),
  ]
    .filter(Boolean)
    .join(" · ");

/**
 * The real questions, straight from the question bank. Class tests and finals
 * are apart, because they ask for answers of a different length.
 */
export default function PastQuestions({
  test,
  final,
}: {
  test: LessonQuestion[];
  final: LessonQuestion[];
}) {
  return (
    <div className="grid gap-8">
      <Group
        title="In class tests"
        advice="Longer answers. Give yourself about a minute for each mark, on paper, and then open the solution."
        exam="ct"
        questions={test}
      />
      <Group
        title="In finals"
        advice="Shorter parts, so write less. Two and a half minutes for each mark is enough."
        exam="final"
        questions={final}
      />
    </div>
  );
}

function Group({
  title,
  advice,
  exam,
  questions,
}: {
  title: string;
  advice: string;
  exam: Exam;
  questions: LessonQuestion[];
}) {
  if (!questions.length) return null;
  return (
    <section aria-label={title} className="grid grid-cols-1 gap-3">
      <h2 className="text-section">{title}</h2>
      <p className="max-w-prose text-base">{advice}</p>
      <ul className="border-line divide-line divide-y border-y">
        {questions.map((question) => (
          <li
            key={question.id}
            className="hover:bg-muted relative flex items-center gap-4 py-4 lg:px-2"
          >
            <div className="grid min-w-0 flex-1 grid-cols-1 gap-1">
              <Gist id={question.id} body={question.body} />
              <p className="text-muted-foreground text-sm">
                {about(question, exam)}
              </p>
            </div>
            {question.right !== null && (
              <span className="flex shrink-0 items-center gap-1.5 text-sm">
                {question.right ? (
                  <>
                    <Check aria-hidden className="size-4" /> Got it
                  </>
                ) : (
                  "Try again"
                )}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { FileUp, Plus } from "lucide-react";
import Choice from "@/components/shared/choice";
import EmptyNote from "@/components/shared/empty-note";
import FilterPills from "@/components/shared/filter-pills";
import PageHeader from "@/components/shared/page-header";
import QuestionForm, { type Topic } from "@/components/questions/question-form";
import QuestionText from "@/components/questions/question-text";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { saveQuestion } from "@/lib/questions/actions";
import type { QuestionState, QuestionView } from "@/lib/questions/data";
import { cn } from "@/lib/utils";
import ImportQuestions from "./import";
import QuestionPanel from "./question-panel";

const states: [QuestionState, string][] = [
  ["draft", "New"],
  ["checked", "Checked"],
  ["retired", "Retired"],
];

const empty: Record<QuestionState, { title: string; text: string }> = {
  draft: {
    title: "No new questions",
    text: "Questions you write or import start here. They can be used right away.",
  },
  checked: {
    title: "No checked questions yet",
    text: "If you are sure of an answer, open the question and mark it as checked.",
  },
  retired: {
    title: "No retired questions",
    text: "Retire a question to stop using it without losing it.",
  },
};

function title({ draft, checked }: Record<QuestionState, number>) {
  const ready = draft + checked;
  if (!ready) return "No questions for this course yet";
  return ready === 1 ? "1 question is ready" : `${ready} questions are ready`;
}

/** One line about a question: its topic and the years it was asked. */
function about({ topic, askedIn }: QuestionView) {
  return [
    topic?.replace(/\.$/, "") ?? "Any topic",
    askedIn.length && "asked in " + askedIn.join(", "),
  ]
    .filter(Boolean)
    .join(" · ");
}

export default function QuestionBank({
  courses,
  course,
  topics,
  count,
  state,
  questions,
}: {
  courses: { code: string; title: string }[];
  course: string;
  topics: Topic[];
  count: Record<QuestionState, number>;
  state: QuestionState;
  questions: QuestionView[];
}) {
  const router = useRouter();
  const [loading, start] = useTransition();
  const [open, setOpen] = useState<string | null>(null);
  const [adding, setAdding] = useState<"one" | "many" | null>(null);
  const show = (code: string, next?: QuestionState, most?: number) => {
    const query = new URLSearchParams({ course: code });
    if (next) query.set("state", next);
    if (most) query.set("most", String(most));
    start(() => router.push("/dashboard/admin/questions?" + query));
  };
  const index = questions.findIndex((question) => question.id === open);
  const question = questions[index];

  return (
    <div className="mx-auto flex max-w-[70rem] flex-col gap-8">
      <Choice
        label="Course"
        value={course}
        onChange={(code) => show(code)}
        options={courses.map(
          ({ code, title }) => [code, code + " · " + title] as const,
        )}
        className="max-w-full self-start"
      />
      <PageHeader
        title={title(count)}
        detail="Students practise on every question that isn’t retired. They report mistakes and fix them together."
        actions={
          <div className="flex flex-wrap gap-2" data-guide="add-questions">
            <Button variant="outline" onClick={() => setAdding("many")}>
              <FileUp aria-hidden /> Import
            </Button>
            <Button onClick={() => setAdding("one")}>
              <Plus aria-hidden /> Add a question
            </Button>
          </div>
        }
      />
      <div data-guide="questions" className="flex flex-col gap-4">
        <FilterPills
          label="Show"
          value={state}
          onChange={(next) => show(course, next as QuestionState)}
          options={states.map(([value, label]) => ({
            value,
            label,
            count: count[value],
          }))}
        />
        {questions.length ? (
          <>
            <ul
              aria-busy={loading}
              className={cn(
                "border-line divide-line divide-y border-y",
                loading && "opacity-60",
              )}
            >
              {questions.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => setOpen(item.id)}
                    className="hover:bg-muted flex w-full flex-col gap-1 px-2 py-3 text-left"
                  >
                    <span className="line-clamp-3 w-full text-base wrap-anywhere [&_.katex-display]:my-1! [&_.katex-display]:text-left! [&_.katex-display>.katex]:text-left!">
                      <QuestionText pieces={item.body} />
                    </span>
                    <span className="text-muted-foreground text-sm">
                      {about(item)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {count[state] > questions.length && (
              <Button
                variant="outline"
                className="self-start"
                disabled={loading}
                onClick={() => show(course, state, questions.length + 60)}
              >
                Show more
              </Button>
            )}
          </>
        ) : (
          <EmptyNote title={empty[state].title}>{empty[state].text}</EmptyNote>
        )}
      </div>

      <Sheet open={!!question} onOpenChange={() => setOpen(null)}>
        <SheetContent className="overflow-y-auto sm:max-w-xl">
          {question && (
            <QuestionPanel
              key={question.id + question.version}
              question={question}
              course={course}
              topics={topics}
              about={about(question)}
              // Checking many in a row is common, so the next one opens.
              onDone={() => setOpen(questions[index + 1]?.id ?? null)}
              onClose={() => setOpen(null)}
            />
          )}
        </SheetContent>
      </Sheet>
      <Sheet open={!!adding} onOpenChange={() => setAdding(null)}>
        <SheetContent className="overflow-y-auto sm:max-w-xl">
          <SheetHeader>
            <SheetTitle>
              {adding === "many" ? "Import questions" : "Add a question"}
            </SheetTitle>
            <SheetDescription>
              {course}. Students can practise on what you add right away.
            </SheetDescription>
          </SheetHeader>
          <div className="px-6 pb-6">
            {adding === "many" ? (
              <ImportQuestions
                course={course}
                topic={topics[0]?.text}
                onDone={() => {
                  setAdding(null);
                  show(course, "draft");
                }}
              />
            ) : (
              adding && (
                <QuestionForm
                  topics={topics}
                  years
                  save={({ topicKey, question, figures }) =>
                    saveQuestion({ course, topicKey, question, figures })
                  }
                  onDone={() => {
                    setAdding(null);
                    show(course, "draft");
                  }}
                />
              )
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

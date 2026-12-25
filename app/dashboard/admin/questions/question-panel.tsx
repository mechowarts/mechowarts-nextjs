"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import { Button } from "@/components/ui/button";
import {
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import QuestionForm, { type Topic } from "@/components/questions/question-form";
import QuestionText from "@/components/questions/question-text";
import {
  saveQuestion,
  setQuestionState,
  showAnswer,
  type Answer,
} from "@/lib/questions/actions";
import type { QuestionState, QuestionView } from "@/lib/questions/data";
import { letter } from "@/lib/questions/letter";
import { cn } from "@/lib/utils";

/** One question in the side panel: read it, see its answer, then decide. */
export default function QuestionPanel({
  question,
  course,
  topics,
  about,
  onDone,
  onClose,
}: {
  question: QuestionView;
  course: string;
  topics: Topic[];
  about: string;
  onDone: () => void;
  onClose: () => void;
}) {
  const action = useScheduleAction();
  const [answer, setAnswer] = useState<Answer>();
  const [editing, setEditing] = useState(false);
  const { id, version, state } = question;

  const reveal = (then?: () => void) =>
    void action.run(
      () => showAnswer(id),
      (data) => {
        setAnswer(data);
        then?.();
      },
    );
  const move = (state: QuestionState) =>
    void action.run(() => setQuestionState({ id, version, state }), onDone);

  if (editing && answer)
    return (
      <>
        <SheetHeader>
          <SheetTitle>Edit the question</SheetTitle>
          <SheetDescription>
            {course}. It counts as new again after you save.
          </SheetDescription>
        </SheetHeader>
        <div className="px-6 pb-6">
          <QuestionForm
            topics={topics}
            texts={answer}
            years
            save={({ topicKey, question, figures }) =>
              saveQuestion({
                id,
                version: answer.version,
                course,
                topicKey,
                question,
                figures,
              })
            }
            onDone={onClose}
          />
        </div>
      </>
    );

  return (
    <>
      <SheetHeader>
        <SheetTitle>
          {
            {
              choice: "Pick one",
              number: "Work out a number",
              written: "Written answer",
            }[question.kind]
          }
        </SheetTitle>
        <SheetDescription>{about}</SheetDescription>
      </SheetHeader>
      <div className="flex flex-col gap-6 px-6 pb-6">
        <div className="text-base wrap-anywhere">
          <QuestionText pieces={question.body} />
        </div>
        {question.choices && (
          <ol className="border-line divide-line divide-y border-y text-base">
            {question.choices.map((choice, i) => {
              const right = answer?.answerIndex === i;
              return (
                <li
                  key={i}
                  className={cn(
                    "grid grid-cols-[1.5rem_minmax(0,1fr)_1.25rem] gap-2 px-2 py-3",
                    right && "bg-selected font-semibold",
                  )}
                >
                  <span className="text-muted-foreground">{letter(i)}</span>
                  <span className="wrap-anywhere">
                    <QuestionText pieces={choice} />
                    {right && <span className="sr-only">, the answer</span>}
                  </span>
                  {right && (
                    <Check aria-hidden className="text-action size-5" />
                  )}
                </li>
              );
            })}
          </ol>
        )}
        {answer ? (
          <section className="flex flex-col gap-2" aria-live="polite">
            {answer.kind === "number" && (
              <p className="text-section">
                {[answer.answerValue, answer.unit]
                  .filter((v) => v !== null)
                  .join(" ")}
                <span className="text-muted-foreground block text-sm font-normal">
                  {answer.tolerancePercent
                    ? `Anything within ${answer.tolerancePercent}% counts as right.`
                    : "Only this exact number counts as right."}
                </span>
              </p>
            )}
            <h3 className="text-section">Solution</h3>
            <div className="text-base wrap-anywhere">
              <QuestionText pieces={answer.drawn} />
            </div>
          </section>
        ) : (
          <div className="flex flex-col items-start gap-2">
            <Button disabled={action.pending} onClick={() => reveal()}>
              Show the answer
            </Button>
          </div>
        )}
        <ActionError error={action.error} />
        <div className="flex flex-wrap gap-2">
          {state === "draft" && answer && (
            <Button disabled={action.pending} onClick={() => move("checked")}>
              <Check aria-hidden /> Mark as checked
            </Button>
          )}
          {state === "retired" ? (
            <Button
              variant="outline"
              disabled={action.pending}
              onClick={() => move("draft")}
            >
              Use it again
            </Button>
          ) : (
            answer && (
              <>
                <Button
                  variant="outline"
                  disabled={action.pending}
                  onClick={() => setEditing(true)}
                >
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  disabled={action.pending}
                  onClick={() => move("retired")}
                >
                  Retire
                </Button>
              </>
            )
          )}
        </div>
      </div>
    </>
  );
}

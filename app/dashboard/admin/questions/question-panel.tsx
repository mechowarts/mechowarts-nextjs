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
import KeepForm from "@/components/questions/keep-form";
import QuestionForm, { type Topic } from "@/components/questions/question-form";
import QuestionText from "@/components/questions/question-text";
import {
  saveQuestion,
  setQuestionState,
  showAnswer,
  type Answer,
} from "@/lib/questions/actions";
import type { QuestionState } from "@/lib/questions/data";
import { letter } from "@/lib/questions/letter";
import type { QuestionView } from "@/lib/questions/manage";
import { reasons } from "@/lib/questions/marking";
import { cn } from "@/lib/utils";

type Report = QuestionView["reports"][number];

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
  const [opened, setOpened] = useState<Answer>();
  const [doing, setDoing] = useState<"edit" | "keep">();
  const { id, reports } = question;
  // The list may be older than the answer, or the other way round. An answer
  // from before somebody's change is not the answer any more.
  const version = Math.max(question.version, opened?.version ?? 0);
  const answer = opened?.version === version ? opened : undefined;
  const { state, kind } = answer ?? question;
  const { body, choices } = answer?.drawn ?? question;

  const move = (state: QuestionState) =>
    void action.run(async () => {
      const result = await setQuestionState({ id, version, state });
      if (!result.stale) return result;
      // It may be in another list by now, so loading the page again would not
      // bring the latest one here.
      const latest = await showAnswer(id);
      if (!latest.data) return { ok: false, error: latest.error };
      setOpened(latest.data);
      return { ok: false, error: result.error + " This is how it is now." };
    }, onDone);

  if (doing === "edit" && opened)
    return (
      <>
        <SheetHeader>
          <SheetTitle>Edit the question</SheetTitle>
          <SheetDescription>
            {course}. It counts as new again after you save.
          </SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-6 px-6 pb-6">
          <Reports reports={reports} />
          <QuestionForm
            topics={topics}
            texts={opened}
            asked
            save={({ topicKey, question, exams, figures, form }, version) =>
              saveQuestion({
                id,
                version,
                course,
                topicKey,
                question,
                exams,
                figures,
                answers:
                  form.get("answers") === "yes"
                    ? reports.map((report) => report.id)
                    : [],
              })
            }
            reload={() => showAnswer(id)}
            onDone={onClose}
          >
            {!!reports.length && (
              <fieldset className="grid gap-1">
                <legend className="mb-1 text-sm font-medium">
                  {reports.length === 1
                    ? "Does your change answer the report?"
                    : "Does your change answer the reports?"}
                </legend>
                {[
                  ["yes", "Yes, it is fixed. Whoever reported it hears that."],
                  ["no", "No, someone still has to look at it."],
                ].map(([value, text]) => (
                  <label
                    key={value}
                    className="flex min-h-11 cursor-pointer items-center gap-3 text-base"
                  >
                    <input
                      type="radio"
                      name="answers"
                      value={value}
                      required
                      className="accent-action size-4 shrink-0"
                    />
                    {text}
                  </label>
                ))}
              </fieldset>
            )}
          </QuestionForm>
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
            }[kind]
          }
        </SheetTitle>
        <SheetDescription>{about}</SheetDescription>
      </SheetHeader>
      <div className="flex flex-col gap-6 px-6 pb-6">
        {state === "checked" && (
          <p className="flex items-center gap-2 text-base">
            <Check aria-hidden className="text-action size-5" />
            This question is checked.
          </p>
        )}
        {state === "retired" && (
          <p className="text-base">
            This question is retired. Students don’t get it any more.
          </p>
        )}
        <Reports reports={reports} />
        <div className="text-base wrap-anywhere">
          <QuestionText pieces={body} />
        </div>
        {choices && (
          <ol className="border-line divide-line divide-y border-y text-base">
            {choices.map((choice, i) => {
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
              <QuestionText pieces={answer.drawn.solution} />
            </div>
          </section>
        ) : (
          <Button
            className="self-start"
            disabled={action.pending}
            onClick={() => void action.run(() => showAnswer(id), setOpened)}
          >
            Show the answer
          </Button>
        )}
        <ActionError error={action.error} />
        <div className="flex flex-wrap gap-2">
          {state === "draft" && answer && !reports.length && (
            <Button disabled={action.pending} onClick={() => move("checked")}>
              <Check aria-hidden /> Mark as checked
            </Button>
          )}
          {state === "checked" && (
            <Button
              variant="outline"
              disabled={action.pending}
              onClick={() => move("draft")}
            >
              Take back the check
            </Button>
          )}
          {state === "retired" && (
            <Button
              variant="outline"
              disabled={action.pending}
              onClick={() => move("draft")}
            >
              Use it again
            </Button>
          )}
          {answer && state !== "retired" && (
            <Button
              variant="outline"
              disabled={action.pending}
              onClick={() => setDoing("edit")}
            >
              Edit
            </Button>
          )}
          {/* Two people have to look, so not for what they reported. */}
          {answer && reports.some((report) => !report.mine) && (
            <Button
              variant="outline"
              disabled={action.pending}
              aria-expanded={doing === "keep"}
              onClick={() => setDoing(doing === "keep" ? undefined : "keep")}
            >
              It is right as it is
            </Button>
          )}
          {answer && state !== "retired" && (
            <Button
              variant="ghost"
              disabled={action.pending}
              onClick={() => move("retired")}
            >
              Retire
            </Button>
          )}
        </div>
        {doing === "keep" && <KeepForm id={id} onDone={onDone} />}
      </div>
    </>
  );
}

/** What students say is wrong, and who. */
function Reports({ reports }: { reports: Report[] }) {
  if (!reports.length) return null;
  return (
    <section
      aria-label="Reports"
      className="border-line grid grid-cols-1 gap-3 border-y py-4"
    >
      <h3 className="text-base font-semibold">
        {reports.length === 1
          ? "1 report is waiting"
          : reports.length + " reports are waiting"}
      </h3>
      <ul className="grid grid-cols-1 gap-3 text-base wrap-anywhere">
        {reports.map(({ id, by, mine, reason, note }) => (
          <li key={id}>
            {note || "You can read it after tonight’s championship."}
            <span className="text-muted-foreground block text-sm">
              {mine ? "You" : by} · {reasons[reason]}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

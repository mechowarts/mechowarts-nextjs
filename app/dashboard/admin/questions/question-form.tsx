"use client";

import { useId, useState } from "react";
import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import Choice from "@/components/shared/choice";
import FilterPills from "@/components/shared/filter-pills";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveQuestion, type Answer } from "@/lib/questions/actions";
import { letter } from "@/lib/questions/letter";
import type { Topic } from "./bank";

const numberOr = (value: string) => (value.trim() ? Number(value) : undefined);

/** Write a question, or change one whose answer is already open. */
export default function QuestionForm({
  course,
  topics,
  id,
  answer,
  onDone,
}: {
  course: string;
  topics: Topic[];
  id?: string;
  answer?: Answer;
  onDone: () => void;
}) {
  const action = useScheduleAction();
  const [kind, setKind] = useState<"choice" | "number">(
    answer?.kind ?? "choice",
  );
  const field = useId();

  function submit(form: FormData) {
    const text = (name: string) => String(form.get(name) ?? "");
    void action.run(
      () =>
        saveQuestion({
          id,
          version: answer?.version,
          course,
          topicKey: text("topic") || null,
          question: {
            kind,
            body: text("body"),
            choices: form.getAll("choice"),
            answerIndex: numberOr(text("right")),
            answerValue: numberOr(text("value")),
            tolerancePercent: numberOr(text("tolerance")),
            unit: text("unit"),
            explanation: text("explanation"),
            askedIn: text("years")
              .split(/[\s,]+/)
              .filter(Boolean)
              .map(Number),
          },
        }),
      onDone,
    );
  }

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        submit(new FormData(event.currentTarget));
      }}
    >
      <FilterPills
        label="Kind of question"
        value={kind}
        onChange={(next) => setKind(next as typeof kind)}
        options={[
          { value: "choice", label: "Pick one of four" },
          { value: "number", label: "Work out a number" },
        ]}
      />
      <div className="grid gap-2">
        <Label htmlFor={field + "body"}>Question</Label>
        <Textarea
          id={field + "body"}
          name="body"
          required
          maxLength={2000}
          defaultValue={answer?.body}
          aria-describedby={field + "help"}
          className="min-h-24"
        />
        <p id={field + "help"} className="text-muted-foreground text-sm">
          Write formulas between $ signs, such as $x^2 + 1$. You see them drawn
          after you save.
        </p>
      </div>
      {kind === "choice" ? (
        <fieldset className="grid gap-2">
          <legend className="mb-2 text-sm font-medium">
            Options. Select the right one.
          </legend>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="grid grid-cols-[2.75rem_minmax(0,1fr)] items-center gap-2"
            >
              <label className="flex min-h-11 cursor-pointer items-center gap-2 text-base">
                <input
                  type="radio"
                  name="right"
                  value={i}
                  required
                  defaultChecked={answer?.answerIndex === i}
                  aria-label={letter(i) + " is right"}
                  className="accent-action size-4"
                />
                {letter(i)}
              </label>
              <Input
                name="choice"
                required
                maxLength={500}
                aria-label={"Option " + letter(i)}
                defaultValue={answer?.choices?.[i]}
              />
            </div>
          ))}
        </fieldset>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="grid gap-2 max-sm:col-span-2">
            <Label htmlFor={field + "value"}>Answer</Label>
            <Input
              id={field + "value"}
              name="value"
              type="number"
              step="any"
              required
              defaultValue={answer?.answerValue ?? undefined}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={field + "unit"}>Unit</Label>
            <Input
              id={field + "unit"}
              name="unit"
              maxLength={20}
              placeholder="V"
              defaultValue={answer?.unit ?? undefined}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={field + "tolerance"}>Tolerance, %</Label>
            <Input
              id={field + "tolerance"}
              name="tolerance"
              type="number"
              step="any"
              min={0}
              max={20}
              defaultValue={answer?.tolerancePercent ?? 2}
            />
          </div>
        </div>
      )}
      <div className="grid gap-2">
        <Label htmlFor={field + "why"}>Explanation</Label>
        <Textarea
          id={field + "why"}
          name="explanation"
          required
          maxLength={4000}
          defaultValue={answer?.explanation}
          className="min-h-24"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor={field + "topic"}>Topic</Label>
          <Choice
            id={field + "topic"}
            label="Topic"
            name="topic"
            defaultValue={answer?.topicKey ?? ""}
            options={[
              ["", "Any topic"],
              ...topics.map(({ key, text }) => [key, text] as const),
            ]}
            className="w-full"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor={field + "years"}>Years it was asked</Label>
          <Input
            id={field + "years"}
            name="years"
            placeholder="2019, 2023"
            defaultValue={answer?.askedIn.join(", ")}
          />
        </div>
      </div>
      <ActionError error={action.error} />
      <Button disabled={action.pending} className="self-start">
        {action.pending ? "Saving…" : "Save as a draft"}
      </Button>
    </form>
  );
}

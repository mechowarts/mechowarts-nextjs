"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { ImagePlus, X } from "lucide-react";
import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import Choice from "@/components/shared/choice";
import FilterPills from "@/components/shared/filter-pills";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Figure } from "@/db/schema";
import { previewQuestion, type Preview } from "@/lib/questions/community";
import { letter } from "@/lib/questions/letter";
import type { ActionResult } from "@/lib/schedule/types";
import QuestionText from "./question-text";

export type Topic = { key: string; text: string };
type Kind = "choice" | "number" | "written";
/** The plain texts of a question that already exists. */
export type QuestionTexts = {
  topicKey: string | null;
  kind: Kind;
  body: string;
  choices: string[] | null;
  answerIndex: number | null;
  answerValue: number | null;
  tolerancePercent: number | null;
  unit: string | null;
  explanation: string;
  figures: Figure[];
  askedIn?: number[];
};
export type QuestionDraft = {
  topicKey: string | null;
  question: unknown;
  figures: Figure[];
  form: FormData;
};

const numberOr = (value: string) => (value.trim() ? Number(value) : undefined);
const MOST_FIGURES = 8;

/** Write a question, or change one whose answer is already open. */
export default function QuestionForm({
  topics,
  texts,
  years,
  submit: label = "Save question",
  save,
  onDone,
  children,
}: {
  topics: Topic[];
  texts?: QuestionTexts;
  /** Whether to ask for the years it was in an exam. */
  years?: boolean;
  submit?: string;
  save: (draft: QuestionDraft) => Promise<ActionResult<undefined>>;
  onDone: () => void;
  /** More fields, above the button. */
  children?: ReactNode;
}) {
  const action = useScheduleAction();
  const [kind, setKind] = useState<Kind>(texts?.kind ?? "choice");
  const [figures, setFigures] = useState(texts?.figures ?? []);
  const [preview, setPreview] = useState<Preview>();
  const form = useRef<HTMLFormElement>(null);
  const body = useRef<HTMLTextAreaElement>(null);
  const field = useId();

  function draft(data: FormData): QuestionDraft {
    const text = (name: string) => String(data.get(name) ?? "");
    return {
      topicKey: text("topic") || null,
      figures,
      form: data,
      question: {
        kind,
        body: text("body"),
        choices: data.getAll("choice"),
        answerIndex: numberOr(text("right")),
        answerValue: numberOr(text("value")),
        tolerancePercent: numberOr(text("tolerance")),
        unit: text("unit"),
        explanation: text("explanation"),
        askedIn: years
          ? text("years")
              .split(/[\s,]+/)
              .filter(Boolean)
              .map(Number)
          : texts?.askedIn,
      },
    };
  }
  const show = () => {
    const { question, figures } = draft(new FormData(form.current!));
    void action.run(() => previewQuestion({ question, figures }), setPreview);
  };

  return (
    <form
      ref={form}
      className="flex flex-col gap-6"
      onChange={() => setPreview(undefined)}
      onSubmit={(event) => {
        event.preventDefault();
        const next = draft(new FormData(event.currentTarget));
        void action.run(() => save(next), onDone);
      }}
    >
      <FilterPills
        label="Kind of question"
        value={kind}
        onChange={(next) => setKind(next as Kind)}
        options={[
          { value: "choice", label: "Pick one of four" },
          { value: "number", label: "Work out a number" },
          { value: "written", label: "Written answer" },
        ]}
      />
      <div className="grid gap-2">
        <Label htmlFor={field + "body"}>Question</Label>
        <Textarea
          ref={body}
          id={field + "body"}
          name="body"
          required
          maxLength={4000}
          defaultValue={texts?.body}
          aria-describedby={field + "help"}
          className="min-h-24"
        />
        <p id={field + "help"} className="text-muted-foreground text-sm">
          Write formulas between $ signs, such as $x^2 + 1$. Use **two stars**
          for bold words and {"{{name}}"} where a picture goes.
        </p>
      </div>
      {kind === "choice" && (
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
                  defaultChecked={texts?.answerIndex === i}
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
                defaultValue={texts?.choices?.[i]}
              />
            </div>
          ))}
        </fieldset>
      )}
      {kind === "number" && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="grid gap-2 max-sm:col-span-2">
            <Label htmlFor={field + "value"}>Answer</Label>
            <Input
              id={field + "value"}
              name="value"
              type="number"
              step="any"
              required
              defaultValue={texts?.answerValue ?? undefined}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={field + "unit"}>Unit</Label>
            <Input
              id={field + "unit"}
              name="unit"
              maxLength={20}
              placeholder="V"
              defaultValue={texts?.unit ?? undefined}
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
              defaultValue={texts?.tolerancePercent ?? 2}
            />
          </div>
        </div>
      )}
      <div className="grid gap-2">
        <Label htmlFor={field + "why"}>Solution</Label>
        <Textarea
          id={field + "why"}
          name="explanation"
          required
          maxLength={12000}
          defaultValue={texts?.explanation}
          className="max-h-96 min-h-32"
        />
      </div>
      <Pictures
        figures={figures}
        onChange={(next, added) => {
          setFigures(next);
          setPreview(undefined);
          // Put it at the end of the question, where most pictures go.
          if (added && body.current) body.current.value += `\n\n{{${added}}}`;
        }}
      />
      <div className={years ? "grid gap-4 sm:grid-cols-2" : "grid gap-4"}>
        <div className="grid gap-2">
          <Label htmlFor={field + "topic"}>Topic</Label>
          <Choice
            id={field + "topic"}
            label="Topic"
            name="topic"
            defaultValue={texts?.topicKey ?? ""}
            options={[
              ["", "Any topic"],
              ...topics.map(({ key, text }) => [key, text] as const),
            ]}
            className="w-full"
          />
        </div>
        {years && (
          <div className="grid gap-2">
            <Label htmlFor={field + "years"}>Years it was asked</Label>
            <Input
              id={field + "years"}
              name="years"
              placeholder="2019, 2023"
              defaultValue={texts?.askedIn?.join(", ")}
            />
          </div>
        )}
      </div>
      {children}
      {preview && (
        <section
          aria-label="Preview"
          className="border-line flex flex-col gap-4 border-y py-4 text-base wrap-anywhere"
        >
          <div>
            <QuestionText pieces={preview.body} />
          </div>
          {preview.choices && (
            <ol className="grid gap-2">
              {preview.choices.map((choice, i) => (
                <li key={i}>
                  <span className="text-muted-foreground">{letter(i)} </span>
                  <QuestionText pieces={choice} />
                </li>
              ))}
            </ol>
          )}
          <h3 className="text-section">Solution</h3>
          <div>
            <QuestionText pieces={preview.solution} />
          </div>
        </section>
      )}
      <ActionError error={action.error} />
      <div className="flex flex-wrap gap-2">
        <Button disabled={action.pending}>
          {action.pending ? "One moment…" : label}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={action.pending}
          onClick={show}
        >
          Preview
        </Button>
      </div>
    </form>
  );
}

function Pictures({
  figures,
  onChange,
}: {
  figures: Figure[];
  onChange: (figures: Figure[], added?: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const field = useId();

  async function add(file: File) {
    setPending(true);
    setError(undefined);
    try {
      const response = await fetch("/api/questions/figures", {
        method: "POST",
        headers: { "Content-Type": "application/octet-stream" },
        body: file,
      });
      const added = await response.json();
      if (!response.ok) throw new Error(added.error);
      let number = figures.length + 1;
      while (figures.some((f) => f.name === "picture-" + number)) number++;
      const name = "picture-" + number;
      // Screenshots have twice the dots they need.
      const size = Math.min(1, 480 / added.width);
      onChange(
        [
          ...figures,
          {
            name,
            id: added.id,
            alt: "",
            width: Math.max(1, Math.round(added.width * size)),
            height: Math.max(1, Math.round(added.height * size)),
          },
        ],
        name,
      );
    } catch (problem) {
      setError(
        problem instanceof Error && problem.message
          ? problem.message
          : "This picture could not be added.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <fieldset className="grid gap-3">
      <legend className="mb-2 text-sm font-medium">Pictures</legend>
      {figures.map((figure) => (
        <div
          key={figure.name}
          className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2"
        >
          <div className="grid gap-2">
            <Label htmlFor={field + figure.name} className="wrap-anywhere">
              What {`{{${figure.name}}}`} shows
            </Label>
            <Input
              id={field + figure.name}
              required
              maxLength={500}
              value={figure.alt}
              placeholder="A 12 V source with two resistors in series"
              onChange={(event) =>
                onChange(
                  figures.map((other) =>
                    other === figure
                      ? { ...figure, alt: event.target.value }
                      : other,
                  ),
                )
              }
            />
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={"Remove " + figure.name}
            onClick={() => onChange(figures.filter((f) => f !== figure))}
          >
            <X aria-hidden />
          </Button>
        </div>
      ))}
      {figures.length < MOST_FIGURES && (
        <>
          <input
            ref={input}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void add(file);
            }}
          />
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            className="justify-self-start"
            onClick={() => input.current?.click()}
          >
            <ImagePlus aria-hidden /> {pending ? "Adding…" : "Add a picture"}
          </Button>
        </>
      )}
      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
    </fieldset>
  );
}

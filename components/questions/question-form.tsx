"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { ImagePlus, Plus, X } from "lucide-react";
import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import Choice from "@/components/shared/choice";
import FilterPills from "@/components/shared/filter-pills";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SheetClose } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import type { Figure, PaperRef } from "@/db/schema";
import { previewQuestion } from "@/lib/questions/community";
import type { Drawn } from "@/lib/questions/formulas";
import { letter } from "@/lib/questions/letter";
import { askedWhere, manageHref } from "@/lib/questions/marking";
import type { ExamsInput } from "@/lib/questions/schema";
import type { ActionResult } from "@/lib/schedule/types";
import { counted } from "@/lib/schedule/names";
import { cn } from "@/lib/utils";
import QuestionText from "./question-text";

export type Topic = { key: string; text: string };
type Kind = "choice" | "number" | "written";
/** The plain texts of a question that already exists. */
export type QuestionTexts = {
  version: number;
  drawn: Drawn;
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
  /** Only for someone who may change where it was asked. */
  askedIn?: number[];
  papers?: PaperRef[];
  marks?: number | null;
};
export type QuestionDraft = {
  topicKey: string | null;
  question: unknown;
  exams: ExamsInput;
  figures: Figure[];
  form: FormData;
};

const numberOr = (value: string) => (value.trim() ? Number(value) : undefined);
const MOST_FIGURES = 8;
const MOST_EXAMS = 20;

/** An exam it was in, as it is typed. Without a kind, only the year is known. */
type Exam = {
  key: number;
  exam: PaperRef["exam"] | "";
  year: string;
  part: string;
};

function examsOf({ papers = [], askedIn = [] }: Partial<QuestionTexts>) {
  const years = askedIn.filter((year) => !papers.some((p) => p.year === year));
  return [
    ...papers,
    ...years.map((year) => ({ exam: "" as const, year, part: "" })),
  ].map((exam, key): Exam => ({ ...exam, key, year: String(exam.year) }));
}

/** Write a question, or change one whose answer is already open. In a sheet. */
export default function QuestionForm({
  topics,
  texts,
  asked,
  submit: label = "Save question",
  save,
  reload,
  onDone,
  children,
}: {
  topics: Topic[];
  texts?: QuestionTexts;
  /** Whether to ask which exams it was in, and for how many marks. */
  asked?: boolean;
  submit?: string;
  /** `version` is the one this person has seen. */
  save: (
    draft: QuestionDraft,
    version: number,
  ) => Promise<ActionResult<{ twin: string } | undefined>>;
  /** Reads the question again when somebody else changed it meanwhile. */
  reload?: () => Promise<ActionResult<QuestionTexts>>;
  onDone: () => void;
  /** More fields, above the button. */
  children?: ReactNode;
}) {
  const action = useScheduleAction();
  const [kind, setKind] = useState<Kind>(texts?.kind ?? "choice");
  const [figures, setFigures] = useState(texts?.figures ?? []);
  const [exams, setExams] = useState(() => examsOf(texts ?? {}));
  const [preview, setPreview] = useState<Drawn>();
  const [drawing, setDrawing] = useState(false);
  /** What somebody else saved while this was being written. */
  const [theirs, setTheirs] = useState<QuestionTexts>();
  const [twin, setTwin] = useState<string>();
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
      },
      exams: {
        marks: numberOr(text("marks")),
        papers: exams.map(({ exam, year, part }) => ({
          exam: exam || null,
          year: Number(year),
          part: exam && part,
        })),
      },
    };
  }
  /** Only one kind of answer is in use. */
  const only = (one: Kind) => ({
    disabled: kind !== one,
    hidden: kind !== one,
  });
  async function show() {
    const { question, figures } = draft(new FormData(form.current!));
    action.setError(null);
    setDrawing(true);
    // Not through `run`: that loads the page again, and a page that has a newer
    // version of this question would close the form.
    const result = await previewQuestion({ question, figures }).catch(() => ({
      ok: false,
      error: "This could not be drawn. Check your connection.",
      data: undefined,
    }));
    setDrawing(false);
    if (result.ok) setPreview(result.data);
    else action.setError({ message: result.error ?? "This can’t be drawn." });
  }
  async function send(next: QuestionDraft) {
    let stale = false;
    setTwin(undefined);
    const saved = await action.run(async () => {
      const result = await save(
        next,
        theirs?.version ?? texts?.version ?? 0,
      ).then(({ data, ...rest }): ActionResult<undefined> => {
        if (!data?.twin) return rest;
        setTwin(data.twin);
        return { ok: false, error: "This question is already in the bank." };
      });
      stale = !!result.stale;
      return result;
    }, onDone);
    if (saved || !stale || !reload) return;
    const latest = await reload().catch(() => undefined);
    if (latest?.data) {
      setTheirs(latest.data);
      action.setError(null);
    } else
      action.setError({
        message:
          (latest?.error ?? "Somebody changed this question meanwhile.") +
          " What you typed is still here.",
      });
  }

  return (
    <form
      ref={form}
      className="flex flex-col gap-6"
      onChange={() => setPreview(undefined)}
      onSubmit={(event) => {
        event.preventDefault();
        void send(draft(new FormData(event.currentTarget)));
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
      {/* The other kinds stay in the page, so a look at them loses nothing.
          The browser leaves out what is disabled. */}
      <fieldset {...only("choice")} className="grid gap-2">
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
      <fieldset
        {...only("number")}
        className="grid grid-cols-2 gap-4 sm:grid-cols-3"
      >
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
      </fieldset>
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
      <div
        className={cn(
          "grid gap-4",
          asked && "sm:grid-cols-[minmax(0,1fr)_7rem]",
        )}
      >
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
        {asked && (
          <div className="grid gap-2">
            <Label htmlFor={field + "marks"}>Marks</Label>
            <Input
              id={field + "marks"}
              name="marks"
              type="number"
              min={0.5}
              max={100}
              step={0.5}
              defaultValue={texts?.marks ?? undefined}
            />
          </div>
        )}
      </div>
      {asked && <Exams exams={exams} onChange={setExams} />}
      {children}
      {preview && (
        <section
          aria-label="Preview"
          className="border-line flex flex-col gap-4 border-y py-4 text-base wrap-anywhere"
        >
          <DrawnQuestion drawn={preview} />
        </section>
      )}
      {theirs && (
        <section
          role="alert"
          className="border-line grid grid-cols-1 gap-2 border-y py-4 text-base"
        >
          <h3 className="font-semibold">
            Somebody changed this question meanwhile
          </h3>
          <p>
            What you typed is still here. If you save now, it replaces their
            version.
          </p>
          <details>
            <summary className="text-action min-h-11 cursor-pointer py-2">
              See their version
            </summary>
            <div className="flex flex-col gap-4 pt-2 wrap-anywhere">
              <DrawnQuestion drawn={theirs.drawn} />
              <p className="text-muted-foreground text-sm">
                {[
                  answerOf(theirs),
                  topics.find((topic) => topic.key === theirs.topicKey)?.text ??
                    "Any topic",
                  theirs.marks && counted(theirs.marks, "mark"),
                  ...askedWhere(theirs),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
          </details>
        </section>
      )}
      {/* Their version is on its way. */}
      <ActionError
        error={reload && action.error?.stale ? null : action.error}
      />
      {twin && (
        <a
          href={manageHref({ question: twin })}
          target="_blank"
          rel="noopener"
          className="text-action -mt-3 text-base underline"
        >
          See the one in the bank
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
      <div className="flex flex-wrap gap-2">
        <Button disabled={action.pending}>
          {action.pending ? "One moment…" : label}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={action.pending || drawing}
          onClick={() => void show()}
        >
          {drawing ? "One moment…" : "Preview"}
        </Button>
        <SheetClose asChild>
          <Button variant="ghost">Cancel</Button>
        </SheetClose>
      </div>
    </form>
  );
}

/** The right answer in a few words. */
const answerOf = ({ kind, answerIndex, answerValue, unit }: QuestionTexts) =>
  kind === "choice"
    ? "Answer " + letter(answerIndex ?? 0)
    : kind === "number" &&
      "Answer " + [answerValue, unit].filter((v) => v !== null).join(" ");

function DrawnQuestion({ drawn }: { drawn: Drawn }) {
  return (
    <>
      <div>
        <QuestionText pieces={drawn.body} />
      </div>
      {drawn.choices && (
        <ol className="grid gap-2">
          {drawn.choices.map((choice, i) => (
            <li key={i}>
              <span className="text-muted-foreground">{letter(i)} </span>
              <QuestionText pieces={choice} />
            </li>
          ))}
        </ol>
      )}
      <h3 className="text-section">Solution</h3>
      <div>
        <QuestionText pieces={drawn.solution} />
      </div>
    </>
  );
}

/** Which exams it was in. Students practise by these. */
function Exams({
  exams,
  onChange,
}: {
  exams: Exam[];
  onChange: (exams: Exam[]) => void;
}) {
  const change = (key: number, part: Partial<Exam>) =>
    onChange(exams.map((e) => (e.key === key ? { ...e, ...part } : e)));
  return (
    <fieldset className="grid gap-3">
      <legend className="mb-2 text-sm font-medium">Exams it was in</legend>
      {exams.map(({ key, exam, year, part }, i) => (
        <div
          key={key}
          className="grid grid-cols-[6rem_minmax(0,1fr)_auto] gap-2 sm:grid-cols-[minmax(0,1fr)_6rem_8rem_auto]"
        >
          <Choice
            label={`Kind of exam ${i + 1}`}
            value={exam}
            onChange={(next) => change(key, { exam: next as Exam["exam"] })}
            options={[
              ["final", "Semester final"],
              ["ct", "Class test"],
              ["", "Only the year is known"],
            ]}
            className="w-full max-sm:col-span-2"
          />
          <Input
            aria-label={`Year of exam ${i + 1}`}
            type="number"
            required
            min={2010}
            max={2100}
            placeholder="2023"
            className="max-sm:row-start-2"
            value={year}
            onChange={(event) => change(key, { year: event.target.value })}
          />
          <Input
            aria-label={`Question number in exam ${i + 1}`}
            maxLength={40}
            disabled={!exam}
            placeholder={exam && (exam === "ct" ? "CT 2 Q1" : "6(b)")}
            className="max-sm:row-start-2"
            value={exam && part}
            onChange={(event) => change(key, { part: event.target.value })}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Remove exam ${i + 1}`}
            onClick={() => onChange(exams.filter((e) => e.key !== key))}
          >
            <X aria-hidden />
          </Button>
        </div>
      ))}
      {exams.length < MOST_EXAMS && (
        <Button
          type="button"
          variant="outline"
          className="justify-self-start"
          onClick={() =>
            onChange([
              ...exams,
              {
                key: Math.max(-1, ...exams.map((e) => e.key)) + 1,
                exam: "final",
                year: "",
                part: "",
              },
            ])
          }
        >
          <Plus aria-hidden /> Add an exam
        </Button>
      )}
    </fieldset>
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

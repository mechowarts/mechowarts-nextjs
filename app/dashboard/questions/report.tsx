"use client";

import { useId, useState } from "react";
import { Flag, Wrench } from "lucide-react";
import FormSheet from "@/components/questions/form-sheet";
import KeepForm from "@/components/questions/keep-form";
import QuestionForm from "@/components/questions/question-form";
import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import Choice from "@/components/shared/choice";
import FilterPills from "@/components/shared/filter-pills";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  SheetClose,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import {
  fixQuestion,
  openFix,
  reportQuestion,
  type FixTexts,
} from "@/lib/questions/community";
import {
  FIX_XP,
  REPORT_XP,
  reasons,
  TAKEN_OUT,
  type Reason,
} from "@/lib/questions/marking";
import type { PracticeQuestion } from "@/lib/questions/practice";

/** Tell the others that something is wrong. */
export function ReportMistake({ question }: { question: PracticeQuestion }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<string>("answer");
  const action = useScheduleAction();
  const field = useId();
  if (question.retired)
    return (
      <p className="text-muted-foreground text-sm">
        This question was taken out of the bank.
      </p>
    );
  if (question.reports.some((report) => report.mine))
    return (
      <p className="text-muted-foreground text-sm">
        You reported this question. Another student will look at it.
      </p>
    );
  return (
    <FormSheet
      open={open}
      onOpenChange={setOpen}
      className="sm:max-w-lg"
      trigger={
        <Button
          variant="ghost"
          data-guide="report"
          className="-ml-3 justify-self-start"
        >
          <Flag aria-hidden /> Report a mistake
        </Button>
      }
    >
      <SheetHeader>
        <SheetTitle>Report a mistake</SheetTitle>
        <SheetDescription>
          Another student looks at it. You earn {REPORT_XP} XP once it is fixed.
        </SheetDescription>
      </SheetHeader>
      <form
        className="flex flex-col gap-6 px-6 pb-6"
        onSubmit={(event) => {
          event.preventDefault();
          const note = String(new FormData(event.currentTarget).get("note"));
          void action.run(
            () =>
              reportQuestion({
                id: question.id,
                reason: reason as Reason,
                note,
              }),
            () => setOpen(false),
          );
        }}
      >
        <div className="grid grid-cols-1 gap-2">
          <Label htmlFor={field + "reason"}>What is wrong?</Label>
          <Choice
            id={field + "reason"}
            label="What is wrong"
            value={reason}
            onChange={setReason}
            options={Object.entries(reasons)}
            className="w-full"
          />
        </div>
        <div className="grid grid-cols-1 gap-2">
          <Label htmlFor={field + "note"}>What should it be?</Label>
          <Textarea
            id={field + "note"}
            name="note"
            required
            minLength={5}
            maxLength={500}
            placeholder="The current should be 2 A. The 4 Ω is in parallel."
          />
        </div>
        <ActionError error={action.error} />
        <div className="flex flex-wrap gap-2">
          <Button disabled={action.pending}>
            {action.pending ? "Sending…" : "Send report"}
          </Button>
          <SheetClose asChild>
            <Button variant="ghost">Cancel</Button>
          </SheetClose>
        </div>
      </form>
    </FormSheet>
  );
}

/** What came of the student's own last report. The bell says the same. */
export function ReportAnswer({ question }: { question: PracticeQuestion }) {
  if (!question.answered) return null;
  const { note, fixed, reply } = question.answered;
  return (
    <section
      aria-label="Your report"
      className="border-line grid max-w-[48rem] grid-cols-1 gap-2 border-y py-4 text-base wrap-anywhere"
    >
      <h2 className="text-base font-semibold">
        {fixed
          ? "Your report was right"
          : reply === TAKEN_OUT
            ? "The question you reported is gone"
            : "The question you reported is right"}
      </h2>
      <p>
        <span className="text-muted-foreground">You wrote: </span>
        {note}
      </p>
      {reply && (
        <p>
          <span className="text-muted-foreground">
            {fixed ? "What was changed: " : "The answer: "}
          </span>
          {reply}
        </p>
      )}
    </section>
  );
}

/** What others reported, and the way to fix it. */
export function FixNotice({ question }: { question: PracticeQuestion }) {
  const [open, setOpen] = useState(false);
  const reports = question.reports.filter((report) => !report.mine);
  // Someone may be writing a fix while another one is saved.
  if (!reports.length && !open) return null;
  return (
    <section
      aria-label="Reported mistakes"
      className="border-line grid max-w-[48rem] grid-cols-1 gap-3 border-y py-4"
    >
      <h2 className="text-base font-semibold">
        {reports.length === 1
          ? "A student thinks something is wrong"
          : reports.length + " students think something is wrong"}
      </h2>
      <ul className="grid grid-cols-1 gap-2 text-base wrap-anywhere">
        {reports.map(({ reason, note }, i) => (
          <li key={i}>
            <span className="text-muted-foreground">{reasons[reason]}: </span>
            {note}
          </li>
        ))}
      </ul>
      <FormSheet
        open={open}
        onOpenChange={setOpen}
        className="sm:max-w-2xl"
        trigger={
          <Button variant="outline" className="justify-self-start">
            <Wrench aria-hidden /> Look into it
          </Button>
        }
      >
        <SheetHeader>
          <SheetTitle>Look into it</SheetTitle>
          <SheetDescription>
            Everyone sees your change right away. You earn {FIX_XP} XP for a
            fix.
          </SheetDescription>
        </SheetHeader>
        <div className="px-6 pb-6">
          <Fix id={question.id} onDone={() => setOpen(false)} />
        </div>
      </FormSheet>
    </section>
  );
}

function Fix({ id, onDone }: { id: string; onDone: () => void }) {
  const action = useScheduleAction();
  const [way, setWay] = useState("fix");
  const [texts, setTexts] = useState<FixTexts>();
  const field = useId();
  return (
    <div className="flex flex-col gap-6">
      <FilterPills
        label="What did you find?"
        value={way}
        onChange={setWay}
        options={[
          { value: "fix", label: "There is a mistake" },
          { value: "keep", label: "It is right as it is" },
        ]}
      />
      {way === "keep" ? (
        <KeepForm id={id} onDone={onDone} />
      ) : texts ? (
        <QuestionForm
          topics={texts.topics}
          texts={texts}
          submit="Save the fix"
          reload={() => openFix(id)}
          save={({ topicKey, question, figures, form }, version) =>
            fixQuestion({
              id,
              version,
              topicKey,
              question,
              figures,
              note: String(form.get("note") ?? ""),
            })
          }
          onDone={onDone}
        >
          <div className="grid grid-cols-1 gap-2">
            <Label htmlFor={field + "note"}>What did you change?</Label>
            <Input
              id={field + "note"}
              name="note"
              required
              minLength={5}
              maxLength={500}
              placeholder="The sign of the last term"
            />
          </div>
        </QuestionForm>
      ) : (
        <>
          <p className="text-base">
            Work it out yourself first. Then open the question and correct only
            what is wrong.
          </p>
          <ActionError error={action.error} />
          <Button
            className="self-start"
            disabled={action.pending}
            onClick={() => void action.run(() => openFix(id), setTexts)}
          >
            {action.pending ? "Opening…" : "Open the question"}
          </Button>
        </>
      )}
    </div>
  );
}

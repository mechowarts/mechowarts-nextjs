"use client";

import { useId, useState } from "react";
import { Flag, Wrench } from "lucide-react";
import QuestionForm from "@/components/questions/question-form";
import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import Choice from "@/components/shared/choice";
import FilterPills from "@/components/shared/filter-pills";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import {
  fixQuestion,
  keepQuestion,
  openFix,
  reportQuestion,
  type FixTexts,
} from "@/lib/questions/community";
import {
  FIX_XP,
  REPORT_XP,
  reasons,
  type Reason,
} from "@/lib/questions/marking";
import type { PracticeQuestion } from "@/lib/questions/practice";

/** Tell the others that something is wrong. */
export function ReportMistake({ question }: { question: PracticeQuestion }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<string>("answer");
  const action = useScheduleAction();
  const field = useId();
  if (question.reports.some((report) => report.mine))
    return (
      <p className="text-muted-foreground text-sm">
        You reported this question. Another student will look at it.
      </p>
    );
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          data-guide="report"
          className="-ml-3 justify-self-start"
        >
          <Flag aria-hidden /> Report a mistake
        </Button>
      </SheetTrigger>
      <SheetContent className="overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Report a mistake</SheetTitle>
          <SheetDescription>
            Another student looks at it. You earn {REPORT_XP} XP once it is
            fixed.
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
          <Button disabled={action.pending} className="self-start">
            {action.pending ? "Sending…" : "Send report"}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}

/** What others reported, and the way to fix it. */
export function FixNotice({ question }: { question: PracticeQuestion }) {
  const [open, setOpen] = useState(false);
  const reports = question.reports.filter((report) => !report.mine);
  if (!reports.length) return null;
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
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="outline" className="justify-self-start">
            <Wrench aria-hidden /> Look into it
          </Button>
        </SheetTrigger>
        <SheetContent className="overflow-y-auto sm:max-w-2xl">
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
        </SheetContent>
      </Sheet>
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
        <form
          className="flex flex-col gap-6"
          onSubmit={(event) => {
            event.preventDefault();
            const reply = String(
              new FormData(event.currentTarget).get("reply"),
            );
            void action.run(() => keepQuestion({ id, reply }), onDone);
          }}
        >
          <div className="grid grid-cols-1 gap-2">
            <Label htmlFor={field + "reply"}>Why is it right?</Label>
            <Textarea
              id={field + "reply"}
              name="reply"
              required
              minLength={10}
              maxLength={500}
            />
            <p className="text-muted-foreground text-sm">
              Whoever reported it gets this answer. No XP for this one.
            </p>
          </div>
          <ActionError error={action.error} />
          <Button disabled={action.pending} className="self-start">
            {action.pending ? "Sending…" : "Send answer"}
          </Button>
        </form>
      ) : texts ? (
        <QuestionForm
          topics={texts.topics}
          texts={texts}
          submit="Save the fix"
          save={({ topicKey, question, figures, form }) =>
            fixQuestion({
              id,
              version: texts.version,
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

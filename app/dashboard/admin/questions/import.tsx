"use client";

import { useId, useState } from "react";
import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { importQuestions } from "@/lib/questions/actions";

type Report = { good: number; problems: { row: number; problem: string }[] };

const example = (course: string, topic?: string) =>
  JSON.stringify(
    [
      {
        course,
        topic: topic ?? null,
        kind: "choice",
        question: "What is $2 + 2$?",
        options: ["3", "4", "5", "6"],
        answer: "B",
        explanation: "Two and two make four.",
        askedIn: [2019, 2023],
      },
      {
        course,
        kind: "number",
        question: "A 10 Ω resistor carries 0.5 A. Find the voltage.",
        answer: 5,
        unit: "V",
        tolerance: 2,
        explanation: "$V = IR = 0.5 \\times 10 = 5$ V.",
      },
    ],
    null,
    2,
  );

const plural = (count: number) =>
  count === 1 ? "1 question" : count + " questions";

/** Paste or open a file, see what it would add, then add it. */
export default function ImportQuestions({
  course,
  topic,
  onDone,
}: {
  course: string;
  /** A real topic, for the example. */
  topic?: string;
  onDone: () => void;
}) {
  const action = useScheduleAction();
  const [text, setText] = useState("");
  const [report, setReport] = useState<Report>();
  const field = useId();

  const change = (next: string) => {
    setText(next);
    setReport(undefined);
    action.setError(null);
  };
  function send(save: boolean) {
    let rows: unknown;
    try {
      rows = JSON.parse(text);
    } catch {
      action.setError({
        message: "This isn’t a JSON file. Compare it with the example.",
      });
      return;
    }
    void action.run(
      () => importQuestions({ course, rows, save }),
      (data) => (save ? onDone() : setReport(data)),
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-2">
        <Label htmlFor={field + "file"}>Open a file</Label>
        <Input
          id={field + "file"}
          type="file"
          accept=".json,application/json"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void file.text().then(change);
          }}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor={field + "text"}>Or paste it here</Label>
        <Textarea
          id={field + "text"}
          value={text}
          onChange={(event) => change(event.target.value)}
          spellCheck={false}
          className="field-sizing-fixed h-48 resize-y"
        />
      </div>
      <details className="text-base">
        <summary className="text-action cursor-pointer py-2">
          What a file looks like
        </summary>
        <pre className="border-line overflow-x-auto rounded-md border p-3 text-sm">
          {example(course, topic)}
        </pre>
      </details>
      <ActionError error={action.error} />
      {report && (
        <section role="status" className="flex flex-col gap-2">
          <h3 className="text-section">
            {report.good
              ? plural(report.good) + " ready to add"
              : "Nothing can be added yet"}
          </h3>
          {!!report.problems.length && (
            <>
              <p className="text-muted-foreground text-sm">
                {plural(report.problems.length)} will be left out:
              </p>
              <ul className="border-line divide-line divide-y border-y text-sm">
                {report.problems.map(({ row, problem }) => (
                  <li key={row} className="flex gap-3 py-2 wrap-anywhere">
                    <span className="shrink-0 tabular-nums">No. {row}</span>
                    {problem}
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}
      <Button
        className="self-start"
        disabled={action.pending || !text.trim() || report?.good === 0}
        onClick={() => send(!!report)}
      >
        {action.pending
          ? "One moment…"
          : report?.good
            ? `Add ${plural(report.good)} to the drafts`
            : "Check the file"}
      </Button>
    </div>
  );
}

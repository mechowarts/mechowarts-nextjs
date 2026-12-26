"use client";

import { useId, useRef, useState } from "react";
import { FileUp } from "lucide-react";
import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { SheetClose } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { importQuestions, type ImportProblem } from "@/lib/questions/actions";
import { manageHref } from "@/lib/questions/marking";

type Report = { good: number; problems: ImportProblem[] };

/** What fits in one request, with some room for how it is sent. */
const MOST_BYTES = 4_000_000;

/** Why a file can't be opened here, before a big one is read. */
function refuse({ name, type, size }: File) {
  if (!/\.(json|txt)$/i.test(name) && !/json|^text\//.test(type))
    return `“${name}” is not a JSON file. Choose one whose name ends in .json.`;
  if (size > MOST_BYTES) return tooBig(size);
}
const tooBig = (size: number) =>
  `This is ${(size / 1e6).toFixed(1)} MB, and 4 MB is the most that can be sent at once. Split it into smaller files.`;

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
        papers: [
          { exam: "final", year: 2023, part: "6(b)" },
          { exam: "ct", year: 2022, part: "CT 1 Q2" },
        ],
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
      {
        course,
        kind: "written",
        question: "Why is a transformer core laminated?",
        marks: 3,
        explanation:
          "Thin sheets with varnish between them make the paths of eddy currents short, so less power is lost as heat.",
        askedIn: [2023],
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
  /** The file whose text is in the box. */
  const [name, setName] = useState<string>();
  const input = useRef<HTMLInputElement>(null);
  const field = useId();

  const change = (next: string) => {
    setText(next);
    setReport(undefined);
    action.setError(null);
  };
  async function open(file: File) {
    const problem = refuse(file);
    const read = problem ? "" : await file.text();
    // A picture with the wrong name has bytes that no text has.
    if (problem || !read.trim() || read.includes("\0"))
      return action.setError({
        message: problem ?? `“${file.name}” has no text in it.`,
      });
    change(read);
    setName(file.name);
  }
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
    const size = new Blob([JSON.stringify(rows)]).size;
    if (size > MOST_BYTES) return action.setError({ message: tooBig(size) });
    void action.run(
      () => importQuestions({ course, rows, save }),
      (data) => (save ? onDone() : setReport(data)),
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <input
          ref={input}
          type="file"
          accept=".json,application/json"
          aria-label="JSON file"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            // Choosing the same file again, once it is corrected, reads it too.
            event.target.value = "";
            if (file) void open(file);
          }}
        />
        <Button variant="outline" onClick={() => input.current?.click()}>
          <FileUp aria-hidden /> Open a file
        </Button>
        {name && text && (
          <span role="status" className="text-base wrap-anywhere">
            {name}
          </span>
        )}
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
                {report.problems.map(({ row, text, problem, twin }) => (
                  <li key={row} className="flex gap-3 py-2 wrap-anywhere">
                    <span className="shrink-0 tabular-nums">No. {row}</span>
                    <span className="grid gap-1">
                      {text && <span>“{text}”</span>}
                      <span className="text-muted-foreground">
                        {problem}{" "}
                        {twin && (
                          <a
                            href={manageHref({ question: twin })}
                            target="_blank"
                            rel="noopener"
                            className="text-action underline"
                          >
                            See it
                            <span className="sr-only">
                              {" "}
                              (opens in a new tab)
                            </span>
                          </a>
                        )}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          disabled={action.pending || !text.trim() || report?.good === 0}
          onClick={() => send(!!report)}
        >
          {action.pending
            ? "One moment…"
            : report?.good
              ? `Add ${plural(report.good)}`
              : "Check the file"}
        </Button>
        <SheetClose asChild>
          <Button variant="ghost">Cancel</Button>
        </SheetClose>
      </div>
    </div>
  );
}

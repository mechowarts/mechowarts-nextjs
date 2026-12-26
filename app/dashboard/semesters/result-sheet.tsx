"use client";

import { useEffect, useRef, useState } from "react";
import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import Choice from "@/components/shared/choice";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { saveResult } from "@/lib/results/actions";
import {
  gpaOf,
  letters,
  showGpa,
  type GradeCourse,
  type Grades,
} from "@/lib/results/grades";

type Props = { level: string; courses: GradeCourse[]; saved?: Grades };

export default function ResultSheet(props: Props) {
  const [open, setOpen] = useState(false);
  const [earned, setEarned] = useState(0);
  return (
    <>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button
            variant="outline"
            data-guide="add-results"
            className="justify-self-end sm:col-start-4"
            aria-label={
              (props.saved ? "Change results of " : "Add results of ") +
              props.level
            }
          >
            {props.saved ? "Change" : "Add results"}
          </Button>
        </SheetTrigger>
        <SheetContent side="right" className="w-full sm:max-w-xl">
          <ResultForm
            {...props}
            onSaved={(xp) => {
              setEarned(xp);
              setOpen(false);
            }}
          />
        </SheetContent>
      </Sheet>
      {/* Here and not in a toast, which would cover the new CGPA. */}
      <p role="status" className="col-span-full text-base empty:hidden">
        {!!earned &&
          `You earned ${earned.toLocaleString("en-US")} XP for your CGPA.`}
      </p>
    </>
  );
}

const grades = letters.map((letter) => [letter, letter] as const);

function ResultForm({
  level,
  courses,
  saved = {},
  onSaved,
}: Props & { onSaved: (earned: number) => void }) {
  const action = useScheduleAction();
  const [chosen, setChosen] = useState(saved);
  const optional = courses.filter((course) => course.elective);
  const [taken, setTaken] = useState(
    optional.find((course) => saved[course.code])?.code ?? "",
  );
  const shown = courses.filter((c) => !c.elective || c.code === taken);
  // A grade given to another optional course must not count.
  const own = Object.fromEntries(
    shown.flatMap(({ code }) => (chosen[code] ? [[code, chosen[code]]] : [])),
  );
  const gpa = gpaOf(shown, own);
  /** How often they tried to save it with something missing. */
  const [tries, setTries] = useState(0);
  const missing = (code: string) => tries > 0 && !own[code];
  const list = useRef<HTMLDivElement>(null);
  // The list is longer than the panel, so go to the first one.
  useEffect(() => {
    if (!tries) return;
    const first = list.current?.querySelector<HTMLElement>("[aria-invalid]");
    first?.focus({ preventScroll: true });
    first?.scrollIntoView?.({ block: "center" });
  }, [tries]);

  async function save() {
    if (shown.some(({ code }) => !own[code]) || (optional.length && !taken))
      return setTries(tries + 1);
    await action.run(
      () => saveResult({ level, grades: own }),
      (data) => onSaved(data?.earned ?? 0),
    );
  }

  return (
    <>
      <SheetHeader className="shrink-0 px-5 py-4 pr-14">
        <SheetTitle>Results of {level}</SheetTitle>
        <SheetDescription>
          Choose your grades as they were published. If you clear a course
          later, change its grade here.
        </SheetDescription>
      </SheetHeader>
      <div
        ref={list}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pb-6"
      >
        <ul className="border-line divide-line divide-y border-y">
          {shown.map((course) => (
            <li
              key={course.code}
              className="flex items-center justify-between gap-4 py-3"
            >
              <span className="min-w-0">
                <span className="block text-base wrap-anywhere">
                  {course.title}
                </span>
                <span className="text-muted-foreground block text-sm tabular-nums">
                  {course.code} · {course.credits}{" "}
                  {course.credits === 1 ? "credit" : "credits"}
                </span>
                {missing(course.code) && (
                  <span className="text-destructive block text-sm">
                    Choose its grade
                  </span>
                )}
              </span>
              <Choice
                label={"Grade in " + course.title}
                placeholder="Grade"
                className="w-24 shrink-0"
                options={grades}
                value={chosen[course.code] ?? ""}
                invalid={missing(course.code)}
                onChange={(letter) =>
                  setChosen({ ...chosen, [course.code]: letter })
                }
              />
            </li>
          ))}
        </ul>
        {optional.length > 0 && (
          <div className="grid gap-1">
            <Choice
              label="Optional course you took"
              className="w-full"
              options={optional.map((c) => [c.code, c.title] as const)}
              value={taken}
              onChange={setTaken}
              invalid={tries > 0 && !taken}
            />
            {tries > 0 && !taken && (
              <p className="text-destructive text-sm">
                Choose the one you took
              </p>
            )}
          </div>
        )}
      </div>
      <div className="bg-popover flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t px-5 py-3">
        <ActionError error={action.error} className="w-full" />
        <p className="text-base tabular-nums" aria-live="polite">
          {gpa === null ? "No grades yet" : "GPA " + showGpa(gpa)}
        </p>
        <Button onClick={save} disabled={action.pending}>
          {action.pending ? "Saving…" : "Save results"}
        </Button>
      </div>
    </>
  );
}

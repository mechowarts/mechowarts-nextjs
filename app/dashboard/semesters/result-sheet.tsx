"use client";

import { useState } from "react";
import { TrendingUp } from "lucide-react";
import { toast } from "sonner";
import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import Choice from "@/components/shared/choice";
import NoticeToast from "@/components/shared/notice-toast";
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
  gradesIssue,
  letters,
  showGpa,
  type GradeCourse,
  type Grades,
} from "@/lib/results/grades";

type Props = { level: string; courses: GradeCourse[]; saved?: Grades };

export default function ResultSheet(props: Props) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          data-guide="add-results"
          aria-label={
            (props.saved ? "Change results of " : "Add results of ") +
            props.level
          }
        >
          {props.saved ? "Change" : "Add results"}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-xl">
        <ResultForm {...props} close={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}

const grades = letters.map((letter) => [letter, letter] as const);

function ResultForm({
  level,
  courses,
  saved = {},
  close,
}: Props & { close: () => void }) {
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

  async function save() {
    const issue = gradesIssue(courses, own);
    if (issue) return action.setError({ message: issue });
    await action.run(
      () => saveResult({ level, grades: own }),
      (data) => {
        close();
        if (data) announce(data);
      },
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
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pb-6">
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
              </span>
              <Choice
                label={"Grade in " + course.title}
                placeholder="Grade"
                className="w-24 shrink-0"
                options={grades}
                value={chosen[course.code] ?? ""}
                onChange={(letter) =>
                  setChosen({ ...chosen, [course.code]: letter })
                }
              />
            </li>
          ))}
        </ul>
        {optional.length > 0 && (
          <Choice
            label="Optional course you took"
            className="w-full"
            options={optional.map((c) => [c.code, c.title] as const)}
            value={taken}
            onChange={setTaken}
          />
        )}
        <ActionError error={action.error} />
      </div>
      <div className="bg-popover flex shrink-0 items-center justify-between gap-4 border-t px-5 py-3">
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

function announce({ earned, cgpa }: { earned: number; cgpa: number }) {
  toast.custom((id) => (
    <NoticeToast
      icon={TrendingUp}
      title={
        earned
          ? `You earned ${earned.toLocaleString("en-US")} XP`
          : "Results saved"
      }
      body={`Your CGPA is ${showGpa(cgpa)}.`}
      onDismiss={() => toast.dismiss(id)}
    />
  ));
}

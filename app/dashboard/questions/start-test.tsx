"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { Timer } from "lucide-react";
import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import Choice from "@/components/shared/choice";
import { TickList } from "@/components/shared/course-topics";
import FilterPills from "@/components/shared/filter-pills";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { startMock } from "@/lib/questions/mock";
import { testHref } from "@/lib/questions/marking";

type Kind = "quick" | "written" | "paper";

const kinds: Record<Kind, { label: string; about: string }> = {
  quick: {
    label: "Quick",
    about: "Short questions that are marked for you, a minute and a half each.",
  },
  written: {
    label: "Written",
    about:
      "Exam questions to answer on paper, two and a half minutes a mark. You mark yourself with the solutions.",
  },
  paper: {
    label: "Past paper",
    about:
      "A whole semester final in up to three hours. It has every question, also the ones you could leave out in the exam. You mark yourself with the solutions.",
  },
};
const sizes = { quick: [10, 20, 30], written: [3, 5, 8] };

/** Choose what to be tested on, then begin. */
export default function StartTest({
  course,
  quick,
  written,
  topics,
  papers,
}: {
  course: string;
  /** How many questions there are of each kind. */
  quick: number;
  written: number;
  topics: string[];
  papers: { id: string; name: string }[];
}) {
  const router = useRouter();
  const action = useScheduleAction();
  const field = useId();
  const most = { quick, written, paper: papers.length };
  const offered = (Object.keys(kinds) as Kind[]).filter((kind) => most[kind]);
  const [kind, setKind] = useState<Kind>(offered[0]);
  const [counts, setCounts] = useState({ quick: 10, written: 3 });
  const [chosen, setChosen] = useState<string[]>([]);
  const [paper, setPaper] = useState(papers[0]?.id ?? "");
  if (!offered.length) return null;

  const begin = () =>
    void action.run(
      () =>
        startMock(
          kind === "paper"
            ? { kind, course, paper }
            : {
                kind,
                course,
                count: counts[kind],
                topics: chosen,
              },
        ),
      (test) => test && router.push(testHref(test.id)),
    );

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" data-guide="take-test">
          <Timer aria-hidden /> Take a test
        </Button>
      </SheetTrigger>
      <SheetContent className="overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Take a test</SheetTitle>
          <SheetDescription>
            The time starts right away. Only you see your marks.
          </SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-6 px-6 pb-6">
          <div className="grid gap-2">
            <FilterPills
              label="Kind of test"
              value={kind}
              onChange={(next) => setKind(next as Kind)}
              options={offered.map((value) => ({
                value,
                label: kinds[value].label,
              }))}
            />
            <p className="text-muted-foreground text-sm">{kinds[kind].about}</p>
          </div>
          {kind === "paper" ? (
            <div className="grid gap-2">
              <Label htmlFor={field}>Paper</Label>
              <Choice
                id={field}
                label="Paper"
                value={paper}
                onChange={setPaper}
                options={papers.map(({ id, name }) => [id, name] as const)}
                className="w-full"
              />
            </div>
          ) : (
            <>
              <div className="grid gap-2">
                <p className="text-sm font-medium">Questions</p>
                <FilterPills
                  label="Questions"
                  value={String(counts[kind])}
                  onChange={(next) =>
                    setCounts({ ...counts, [kind]: Number(next) })
                  }
                  options={sizes[kind]
                    .filter((_, i, all) => !i || all[i - 1] < most[kind])
                    .map((size) => ({
                      value: String(size),
                      label: String(size),
                    }))}
                />
              </div>
              <TickList
                legend="Topics. Choose none for the whole course."
                search="Search topics"
                options={topics.map((topic) => ({
                  value: topic,
                  label: topic,
                }))}
                chosen={chosen}
                onChange={setChosen}
              />
            </>
          )}
          <ActionError error={action.error} />
          <Button
            className="self-start"
            disabled={action.pending}
            onClick={begin}
          >
            {action.pending ? "Getting it ready…" : "Start now"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

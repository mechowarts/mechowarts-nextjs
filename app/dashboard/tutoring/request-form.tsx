"use client";

import { useEffect, useId, useState } from "react";
import { Plus } from "lucide-react";
import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import Choice from "@/components/shared/choice";
import CourseTopics from "@/components/shared/course-topics";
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
import type { CourseOption } from "@/lib/schedule/curriculum";
import { addDays } from "@/lib/schedule/dates";
import { courseTopics, saveRequest } from "@/lib/tutoring/actions";
import type { OwnRequest } from "@/lib/tutoring/data";
import {
  HIGHEST_PRICE,
  LOWEST_PRICE,
  MOST_DAYS,
  places,
  type Place,
} from "@/lib/tutoring/words";

export type FormChoices = {
  courses: CourseOption[];
  /** The semester the student is in now. */
  level?: string;
  today: string;
};

export function AskForHelp(choices: FormChoices) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button data-guide="ask">
          <Plus aria-hidden /> Ask for help
        </Button>
      </SheetTrigger>
      <SheetContent className="overflow-y-auto sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>Ask for help</SheetTitle>
          <SheetDescription>
            Students of your series and older ones see this with your name, and
            offer to teach you at their own price.
          </SheetDescription>
        </SheetHeader>
        <div className="px-6 pb-6">
          <RequestForm {...choices} onDone={() => setOpen(false)} />
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default function RequestForm({
  courses,
  level: now,
  today,
  request,
  onDone,
}: FormChoices & { request?: OwnRequest; onDone: () => void }) {
  const action = useScheduleAction();
  const field = useId();
  const [course, setCourse] = useState(request?.course.code ?? "");
  const [chosen, setChosen] = useState(request?.topics ?? []);
  const [topics, setTopics] = useState<string[] | null>(null);
  useEffect(() => {
    if (!course) return;
    let left = false;
    void courseTopics(course).then(
      (result) => !left && setTopics(result.data ?? []),
      () => !left && setTopics([]),
    );
    return () => {
      left = true;
    };
  }, [course]);
  const pick = (code: string) => {
    setCourse(code);
    setChosen([]);
    setTopics(null);
  };

  function submit(form: FormData) {
    const text = (name: string) => String(form.get(name) ?? "");
    void action.run(
      () =>
        saveRequest({
          id: request?.id,
          version: request?.version,
          request: {
            course,
            topics: chosen,
            body: text("body"),
            requirements: text("requirements"),
            budget: text("budget") ? Number(text("budget")) : null,
            place: text("place") as Place,
            until: text("until"),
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
      <CourseTopics
        courses={courses}
        level={now}
        course={course}
        onCourse={pick}
        topics={topics}
        chosen={chosen}
        onChosen={setChosen}
      />
      <div className="grid gap-2">
        <Label htmlFor={field + "body"}>What you need</Label>
        <Textarea
          id={field + "body"}
          name="body"
          required
          minLength={10}
          maxLength={1000}
          defaultValue={request?.body}
          placeholder="I can’t solve convolution problems. I have a class test on Sunday."
          className="min-h-24"
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor={field + "requirements"}>
          Requirements for the tutor, if any
        </Label>
        <Textarea
          id={field + "requirements"}
          name="requirements"
          maxLength={500}
          defaultValue={request?.requirements ?? undefined}
          placeholder="At least an A in this course"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="grid content-start gap-2">
          <Label htmlFor={field + "budget"}>Budget, in taka</Label>
          <Input
            id={field + "budget"}
            name="budget"
            type="number"
            inputMode="numeric"
            min={LOWEST_PRICE}
            max={HIGHEST_PRICE}
            defaultValue={request?.budget ?? undefined}
            placeholder="Optional"
          />
        </div>
        <div className="grid content-start gap-2">
          <Label htmlFor={field + "place"}>Where</Label>
          <Choice
            id={field + "place"}
            label="Where"
            name="place"
            className="w-full"
            defaultValue={request?.place ?? "either"}
            options={Object.entries(places)}
          />
        </div>
        <div className="grid content-start gap-2">
          <Label htmlFor={field + "until"}>Last day for bids</Label>
          <Input
            id={field + "until"}
            name="until"
            type="date"
            required
            min={today}
            max={addDays(today, MOST_DAYS)}
            defaultValue={request?.until ?? addDays(today, 7)}
          />
        </div>
      </div>
      <ActionError error={action.error} />
      <Button disabled={action.pending} className="self-start">
        {action.pending
          ? "Saving…"
          : request
            ? "Save changes"
            : "Put it on the wall"}
      </Button>
    </form>
  );
}

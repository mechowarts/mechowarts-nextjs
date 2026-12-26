"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { createSemesterAction } from "@/lib/schedule/actions";
import {
  firstDayIssue,
  firstDayRange,
  nextSemester,
  sessionIssue,
} from "@/lib/schedule/semester-rules";
import { levels } from "@/lib/schedule/topics";
import type { SemesterOption } from "@/lib/schedule/types";

import ActionError from "./action-error";
import { useScheduleAction } from "./use-schedule-action";

export default function NewSemesterSheet({
  open,
  onOpenChange,
  seriesCode,
  electives,
  latest,
  today,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  seriesCode: string;
  electives: { level: string; code: string; title: string }[];
  /** The latest semester of the series. The new one follows it. */
  latest?: SemesterOption;
  today: string;
}) {
  const [suggested] = useState(() => nextSemester(seriesCode, latest));
  const [level, setLevel] = useState(suggested.level);
  const [session, setSession] = useState(suggested.session);
  const current =
    latest?.state === "active" ? latest.firstTeachingDate : undefined;
  const [firstDate, setFirstDate] = useState("");
  const [targetWeeks, setTargetWeeks] = useState("13");
  const [electiveCode, setElectiveCode] = useState("");
  const options = electives.filter((c) => c.level === level);
  const action = useScheduleAction(
    JSON.stringify([level, session, firstDate, targetWeeks, electiveCode]),
  );
  const router = useRouter();

  const submit = async () => {
    const issue =
      sessionIssue(session.trim()) ?? firstDayIssue(firstDate, today, current);
    if (issue) return action.setError({ message: issue });
    const ok = await action.run(
      () =>
        createSemesterAction({
          seriesCode,
          level,
          academicSession: session,
          firstTeachingDate: firstDate,
          targetTeachingWeeks: Number(targetWeeks),
          electiveCode,
        }),
      (data) => {
        if (!data) return;
        router.push(
          `/dashboard/admin/semesters?series=${encodeURIComponent(
            seriesCode,
          )}&semester=${encodeURIComponent(data.semesterId)}`,
        );
      },
    );
    if (ok) {
      onOpenChange(false);
      setFirstDate("");
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>New semester</SheetTitle>
          <SheetDescription>
            This makes a draft that students don’t see. Activate it when its
            teachers and timetable are ready.
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 space-y-4 overflow-y-auto px-6 pb-6">
          <ActionError error={action.error} />
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="new-semester-level">Level</Label>
              <Select
                value={level}
                onValueChange={(v) => {
                  setLevel(v);
                  setElectiveCode("");
                }}
              >
                <SelectTrigger id="new-semester-level" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {levels.map((l) => (
                      <SelectItem key={l} value={l}>
                        {l}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-semester-session">Academic session</Label>
              <Input
                id="new-semester-session"
                value={session}
                onChange={(event) => setSession(event.target.value)}
                placeholder="2025-2026"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-semester-first-date">
                First teaching date
              </Label>
              <Input
                id="new-semester-first-date"
                type="date"
                {...firstDayRange(today, current)}
                value={firstDate}
                onChange={(event) => setFirstDate(event.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-semester-weeks">Target teaching weeks</Label>
              <Select value={targetWeeks} onValueChange={setTargetWeeks}>
                <SelectTrigger id="new-semester-weeks" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="13">13 weeks</SelectItem>
                  <SelectItem value="14">14 weeks</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {options.length > 0 && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="elective">Elective</Label>
              <Select value={electiveCode} onValueChange={setElectiveCode}>
                <SelectTrigger id="elective" className="w-full">
                  <SelectValue placeholder="Choose one elective" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {options.map((c) => (
                      <SelectItem key={c.code} value={c.code}>
                        {c.code} · {c.title}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          )}
          <p className="bg-muted rounded-lg p-3 text-sm">
            The draft starts with the {level} courses, credits and syllabuses.
            Assign teachers after creation.
          </p>
          <Button
            type="button"
            onClick={submit}
            disabled={
              action.pending ||
              !firstDate ||
              !session ||
              (options.length > 0 && !electiveCode)
            }
          >
            Create draft semester
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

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

import ActionError from "./action-error";
import { useScheduleAction } from "./use-schedule-action";

export default function NewSemesterSheet({
  open,
  onOpenChange,
  seriesCode,
  electives,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  seriesCode: string;
  electives: { level: string; code: string; title: string }[];
}) {
  const [level, setLevel] = useState("1-1");
  const [session, setSession] = useState(
    "20" + seriesCode + "-" + (2001 + Number(seriesCode)),
  );
  const [firstDate, setFirstDate] = useState("");
  const [targetWeeks, setTargetWeeks] = useState("13");
  const [electiveCode, setElectiveCode] = useState("");
  const options = electives.filter((c) => c.level === level);
  const action = useScheduleAction();
  const router = useRouter();

  const submit = async () => {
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
          `/dashboard/admin?tab=semesters&series=${encodeURIComponent(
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
            This creates a draft semester for the selected series. Activate it
            when the routine and assessments are ready.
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
                    {[
                      "1-1",
                      "1-2",
                      "2-1",
                      "2-2",
                      "3-1",
                      "3-2",
                      "4-1",
                      "4-2",
                    ].map((l) => (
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
                value={firstDate}
                onChange={(event) => setFirstDate(event.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-semester-weeks">Target teaching weeks</Label>
              <Select value={targetWeeks} onValueChange={setTargetWeeks}>
                <SelectTrigger
                  id="new-semester-weeks"
                  className="border-b-input w-full border-b px-2"
                >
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

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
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
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  seriesCode: string;
}) {
  const [level, setLevel] = useState("1-1");
  const [session, setSession] = useState("2025-2026");
  const [firstDate, setFirstDate] = useState("");
  const [targetWeeks, setTargetWeeks] = useState("13");
  const [theoryCourses, setTheoryCourses] = useState("5");
  const [teachersPerCourse, setTeachersPerCourse] = useState("2");
  const [testsPerTeacher, setTestsPerTeacher] = useState("2");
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
          theoryCourseCount: Number(theoryCourses),
          teachersPerCourse: Number(teachersPerCourse),
          testsPerTeacher: Number(testsPerTeacher),
        }),
      (data) => {
        if (!data) return;
        router.push(
          `/dashboard/schedule/class-routine?series=${encodeURIComponent(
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

  const counts = [
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    "10",
    "11",
    "12",
  ];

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
              <Input
                id="new-semester-level"
                value={level}
                onChange={(event) => setLevel(event.target.value)}
                placeholder="1-1"
              />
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

          <div className="border-border bg-muted/30 space-y-3 rounded-lg border border-dashed p-3">
            <p className="text-sm font-semibold">Starting defaults</p>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="new-semester-courses">Theory courses</Label>
                <Select value={theoryCourses} onValueChange={setTheoryCourses}>
                  <SelectTrigger
                    id="new-semester-courses"
                    className="border-b-input w-full border-b px-2"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {counts.map((count) => (
                      <SelectItem key={count} value={count}>
                        {count}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="new-semester-teachers">Teachers each</Label>
                <Select
                  value={teachersPerCourse}
                  onValueChange={setTeachersPerCourse}
                >
                  <SelectTrigger
                    id="new-semester-teachers"
                    className="border-b-input w-full border-b px-2"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {counts.slice(0, 6).map((count) => (
                      <SelectItem key={count} value={count}>
                        {count}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="new-semester-tests">Tests each</Label>
                <Select
                  value={testsPerTeacher}
                  onValueChange={setTestsPerTeacher}
                >
                  <SelectTrigger
                    id="new-semester-tests"
                    className="border-b-input w-full border-b px-2"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {counts.slice(0, 6).map((count) => (
                      <SelectItem key={count} value={count}>
                        {count}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <p className="text-muted-foreground text-xs">
              Defaults match the common Mechatronics semester shape. You can add
              or remove courses, teachers, and test slots after creating the
              draft.
            </p>
          </div>

          <Button
            type="button"
            onClick={submit}
            disabled={action.pending || !firstDate}
          >
            Create draft semester
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

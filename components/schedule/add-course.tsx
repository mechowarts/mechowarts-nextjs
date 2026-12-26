"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { addCourseAction } from "@/lib/schedule/actions";
import { codeKey, counted } from "@/lib/schedule/names";
import type { CourseType, SemesterData } from "@/lib/schedule/types";
import ActionError from "./action-error";
import { typeNames } from "./course-fields";
import { useScheduleAction } from "./use-schedule-action";

export type CatalogCourse = {
  code: string;
  title: string;
  level: string;
  type: CourseType;
  credits: string;
  elective: boolean;
};

export default function AddCourse({
  data,
  catalog,
  onAdded,
}: {
  data: SemesterData;
  /** The shared curriculum. What it knows doesn't have to be typed. */
  catalog: CatalogCourse[];
  onAdded: (code: string) => void;
}) {
  const { semester } = data;
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [type, setType] = useState<CourseType>("theory");
  const action = useScheduleAction(JSON.stringify([code, title, type]));
  const has = (course: { code: string }) =>
    !!codeKey(code) && codeKey(course.code) === codeKey(code);
  const known = catalog.find(has);
  const present = data.courses.find(has);
  const add = () =>
    action.run(
      () =>
        addCourseAction({
          semesterId: semester.id,
          seriesCode: semester.seriesCode,
          code,
          title,
          type,
          expectedVersion: semester.version,
        }),
      () => {
        onAdded(known?.code ?? code);
        setCode("");
        setTitle("");
        setType("theory");
        setOpen(false);
      },
    );
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (action.pending) return;
        action.setError(null);
        setOpen(next);
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline">
          <Plus aria-hidden />
          Add course
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a course</DialogTitle>
          <DialogDescription>Only this semester will change.</DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            void add();
          }}
        >
          <div className="space-y-1">
            <Label htmlFor="new-course-code">Code</Label>
            <Input
              id="new-course-code"
              list="curriculum"
              required
              maxLength={24}
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="ME 2115"
            />
            <datalist id="curriculum">
              {catalog.map((course) => (
                <option key={course.code} value={course.code}>
                  {course.title}
                </option>
              ))}
            </datalist>
          </div>
          {present ? (
            <p role="status">{present.code} is in this semester already.</p>
          ) : known ? (
            <div role="status" className="bg-muted rounded-lg p-3">
              <p className="font-semibold">{known.title}</p>
              <p className="text-muted-foreground text-sm">
                {typeNames[known.type]} ·{" "}
                {counted(Number(known.credits), "credit")} · Semester{" "}
                {known.level}. The syllabus comes with it.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-1">
                <Label htmlFor="new-course-title">Title</Label>
                <Input
                  id="new-course-title"
                  required
                  maxLength={160}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Thermodynamics"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="new-course-type">Type</Label>
                <Select
                  value={type}
                  onValueChange={(value) => setType(value as CourseType)}
                >
                  <SelectTrigger id="new-course-type" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="theory">{typeNames.theory}</SelectItem>
                    <SelectItem value="lab">{typeNames.lab}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}
          <ActionError error={action.error} />
          <Button disabled={action.pending || !!present}>
            {action.pending ? "Adding…" : "Add course"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

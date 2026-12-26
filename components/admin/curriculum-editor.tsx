"use client";
import { useState } from "react";
import {
  updateCourseAction,
  updateCurriculumAction,
} from "@/lib/schedule/actions";
import { Button } from "@/components/ui/button";
import { Pencil, Library } from "lucide-react";
import { useAskFirst } from "@/components/shared/use-ask-first";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  CourseFields,
  readCourseFields,
} from "@/components/schedule/course-fields";
import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";

export default function CurriculumEditor({
  course,
  semester,
}: {
  semester?: {
    courseId: string;
    semesterId: string;
    seriesCode: string;
    expectedVersion: number;
    type: "lab" | "theory";
  };
  course: {
    code: string;
    title: string;
    credits?: string | null;
    contact?: string | null;
    syllabus?: string | null;
    version: number;
  };
}) {
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const action = useScheduleAction();
  const label = semester ? "Edit course" : "Edit shared curriculum";
  const Icon = semester ? Pencil : Library;
  const ask = useAskFirst(editing, (open) => {
    action.setError(null);
    setEditing(open);
    setSaved(false);
  });
  return (
    <Dialog
      open={editing}
      onOpenChange={(open) => {
        if (!action.pending) ask.onOpenChange(open);
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline">
          <Icon aria-hidden />
          {label}
        </Button>
      </DialogTrigger>
      {saved && (
        <span className="text-primary text-sm" role="status">
          Saved
        </span>
      )}
      <DialogContent
        className="gap-4 overflow-y-auto sm:max-w-2xl"
        onChange={ask.onChange}
      >
        {ask.question}
        <DialogHeader className="pr-8">
          <DialogTitle>
            {label} · {course.code}
          </DialogTitle>
          <DialogDescription>
            {semester
              ? "Changes apply to this semester."
              : "Changes apply to the shared curriculum and future drafts. Existing semesters keep their own copy."}
          </DialogDescription>
        </DialogHeader>
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            const fields = readCourseFields(new FormData(e.currentTarget));
            void action.run(
              () =>
                semester
                  ? updateCourseAction({
                      ...fields,
                      ...semester,
                      code: course.code,
                    })
                  : updateCurriculumAction({
                      ...fields,
                      code: course.code,
                      expectedVersion: course.version,
                    }),
              () => {
                setSaved(true);
                setEditing(false);
              },
            );
          }}
        >
          <CourseFields course={course} required={!semester} />
          <ActionError error={action.error} />
          <DialogFooter>
            <DialogClose asChild>
              <Button
                size="sm"
                type="button"
                variant="outline"
                disabled={action.pending}
              >
                Cancel
              </Button>
            </DialogClose>
            <Button size="sm" disabled={action.pending}>
              {action.pending
                ? "Saving…"
                : semester
                  ? "Save course"
                  : "Save curriculum"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

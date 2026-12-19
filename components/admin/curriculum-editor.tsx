"use client";
import { useState } from "react";
import {
  updateCourseAction,
  updateCurriculumAction,
} from "@/lib/schedule/actions";
import { Button } from "@/components/ui/button";
import { Pencil, Library } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
  return (
    <Dialog
      open={editing}
      onOpenChange={(open) => {
        if (action.pending) return;
        action.setError(null);
        setEditing(open);
        setSaved(false);
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm" variant="ghost">
          <Icon aria-hidden />
          {label}
        </Button>
      </DialogTrigger>
      {saved && (
        <span className="text-primary text-xs" role="status">
          Saved
        </span>
      )}
      <DialogContent className="max-h-[88dvh] gap-4 overflow-y-auto sm:max-w-2xl">
        <DialogHeader className="pr-8">
          <DialogTitle>
            {label} · {course.code}
          </DialogTitle>
          <DialogDescription>
            {semester
              ? "Changes apply to this semester. Use a colon after chapter headings. Renaming a topic resets its progress."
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
          <div className="flex justify-end gap-2">
            <Button
              size="sm"
              type="button"
              variant="outline"
              disabled={action.pending}
              onClick={() => setEditing(false)}
            >
              Cancel
            </Button>
            <Button size="sm" disabled={action.pending}>
              {action.pending
                ? "Saving…"
                : semester
                  ? "Save course"
                  : "Save curriculum"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

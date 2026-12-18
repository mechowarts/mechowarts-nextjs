"use client";
import { useState } from "react";
import {
  updateCourseAction,
  updateCurriculumAction,
} from "@/lib/schedule/actions";
import { Button } from "@/components/ui/button";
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
  if (!editing)
    return (
      <div className="mt-3 flex items-center gap-3">
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setEditing(true);
            setSaved(false);
          }}
        >
          {semester ? "Edit course syllabus" : "Edit curriculum"}
        </Button>
        {saved && <span role="status">Saved</span>}
      </div>
    );
  return (
    <form
      className="mt-4 flex flex-col gap-3"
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
      <p className="text-muted-foreground text-sm">
        {semester
          ? "Use chapter headings followed by a colon. Renamed topics start with fresh progress."
          : "Changes apply to the shared curriculum and future drafts. Existing semesters keep their own copy."}
      </p>
      <CourseFields course={course} required={!semester} />
      <ActionError error={action.error} />
      <div className="flex gap-2">
        <Button size="sm" disabled={action.pending}>
          Save curriculum
        </Button>
        <Button
          size="sm"
          type="button"
          variant="outline"
          onClick={() => setEditing(false)}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}

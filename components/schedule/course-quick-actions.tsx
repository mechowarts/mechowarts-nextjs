"use client";
import { useState } from "react";
import { Ellipsis } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import Choice from "@/components/shared/choice";
import { Button } from "@/components/ui/button";
import { updateTopicsAction } from "@/lib/schedule/actions";
import type { TeacherView } from "@/lib/schedule/types";
import { statuses, type TopicStatus } from "@/lib/schedule/topics";
import ActionError from "./action-error";
import { teacherOptions } from "./teacher-names";
import { useScheduleAction } from "./use-schedule-action";

export default function CourseQuickActions({
  code,
  teachers,
  editor,
  keys,
}: {
  code: string;
  teachers: Pick<TeacherView, "id" | "teacherName" | "photo">[];
  editor: {
    semesterId: string;
    seriesCode: string;
    courseId: string;
    expectedVersion: number;
  };
  keys: string[];
}) {
  const [open, setOpen] = useState(false);
  const action = useScheduleAction();
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={"More for " + code}
          title="More"
        >
          <Ellipsis />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end">
        <form
          className="grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            const teacher = String(form.get("teacher"));
            const status = String(form.get("status"));
            if (!teacher && !status) {
              action.setError({
                message: "Choose a teacher or progress status.",
              });
              return;
            }
            void action.run(
              () =>
                updateTopicsAction({
                  ...editor,
                  keys,
                  teacherId: teacher === "none" ? null : teacher || undefined,
                  status: status ? (status as TopicStatus) : undefined,
                }),
              () => setOpen(false),
            );
          }}
        >
          <strong>
            {code} · All {keys.length} topics
          </strong>
          <Choice
            label="Teacher"
            name="teacher"
            className="w-full"
            options={[
              ["", "Keep teachers"],
              ...teacherOptions(teachers),
              ["none", "Unassign"],
            ]}
          />
          <Choice
            label="Progress"
            name="status"
            className="w-full"
            options={[
              ["", "Keep progress"],
              ...statuses.map((s) => [s, s] as const),
            ]}
          />
          <ActionError error={action.error} />
          <Button size="sm" disabled={action.pending}>
            Apply to course
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}

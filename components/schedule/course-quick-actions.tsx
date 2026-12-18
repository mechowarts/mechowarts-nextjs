"use client";
import { useState } from "react";
import { Ellipsis } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { updateTopicsAction } from "@/lib/schedule/actions";
import { statuses, type TopicStatus } from "@/lib/schedule/topics";
import ActionError from "./action-error";
import { useScheduleAction } from "./use-schedule-action";

export default function CourseQuickActions({
  code,
  teachers,
  editor,
  keys,
}: {
  code: string;
  teachers: { id: string; teacherName: string }[];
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
          size="icon-sm"
          aria-label={"Quick actions for " + code}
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
          <label className="grid gap-1 text-sm">
            Teacher
            <select name="teacher" className="bg-card rounded-md border p-2">
              <option value="">Keep assignments</option>
              {teachers.map((t) => (
                <option value={t.id} key={t.id}>
                  {t.teacherName}
                </option>
              ))}
              <option value="none">Unassign</option>
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            Progress
            <select name="status" className="bg-card rounded-md border p-2">
              <option value="">Keep progress</option>
              {statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <ActionError error={action.error} />
          <Button size="sm" disabled={action.pending}>
            Apply to course
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}

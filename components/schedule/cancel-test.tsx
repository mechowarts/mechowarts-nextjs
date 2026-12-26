"use client";

import { useState } from "react";

import ConfirmAction from "@/components/shared/confirm-action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveClassTestAction } from "@/lib/schedule/actions";
import { savedTest } from "@/lib/schedule/class-tests";
import type { ClassTestView, SemesterData } from "@/lib/schedule/types";
import type { useScheduleAction } from "./use-schedule-action";

/** Calls a class test off. It stays with its topics and can come back. */
export default function CancelTest({
  test,
  quiz = false,
  semester,
  action,
  close,
}: {
  test: ClassTestView;
  quiz?: boolean;
  semester: SemesterData["semester"];
  action: ReturnType<typeof useScheduleAction>;
  close: () => void;
}) {
  const [reason, setReason] = useState("");
  const name = quiz ? "quiz" : "test";
  return (
    <ConfirmAction
      title={quiz ? "Cancel this lab quiz?" : "Cancel this class test?"}
      description={
        (quiz || semester.testsPublishedAt ? "Students are told. " : "") +
        "It stays in the class tests with its topics, crossed out, and you can restore it."
      }
      fields={
        <div className="space-y-1.5">
          <Label htmlFor="cancel-reason">Reason (optional)</Label>
          <Input
            id="cancel-reason"
            maxLength={200}
            value={reason}
            placeholder="The teacher is away"
            onChange={(event) => setReason(event.target.value)}
          />
        </div>
      }
      confirm={"Cancel " + name}
      keep={"Keep " + name}
      onConfirm={() =>
        void action.run(
          () =>
            saveClassTestAction({
              ...savedTest(test),
              semesterId: semester.id,
              seriesCode: semester.seriesCode,
              expectedVersion: semester.version,
              state: "cancelled",
              cancellationNotice: reason.trim() || null,
            }),
          close,
        )
      }
    >
      <Button variant="ghost" className="text-danger" disabled={action.pending}>
        {"Cancel " + name}
      </Button>
    </ConfirmAction>
  );
}

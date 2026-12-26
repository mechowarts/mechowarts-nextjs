"use client";

import { useState } from "react";

import ConfirmAction from "@/components/shared/confirm-action";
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
  deletePrivateResultAction,
  savePrivateResultAction,
} from "@/lib/schedule/actions";
import { formatScoreCents } from "@/lib/schedule/average";
import type { PrivateMark } from "@/lib/schedule/types";

import ActionError from "./action-error";
import { useScheduleAction } from "./use-schedule-action";

export default function ResultEntry({
  assessmentId,
  kind,
  close,
  result,
  tooEarly = null,
}: {
  assessmentId: string;
  kind: "test" | "final";
  close: () => void;
  result: PrivateMark | null;
  /** Why there can't be marks yet. */
  tooEarly?: string | null;
}) {
  const [state, setState] = useState<"score" | "absent">(
    result?.state ?? "score",
  );
  const [score, setScore] = useState(
    result?.scoreCents !== null && result?.scoreCents !== undefined
      ? formatScoreCents(result.scoreCents)
      : "",
  );
  const action = useScheduleAction();

  const save = async () => {
    await action.run(
      () =>
        savePrivateResultAction({
          assessmentId,
          kind,
          state,
          score: state === "score" ? score : null,
          expectedVersion: result?.version ?? 0,
        }),
      close,
    );
  };

  const remove = result && (
    <ConfirmAction
      title="Remove this mark?"
      description="It is taken out of your average. You can add it again."
      confirm="Remove"
      onConfirm={() =>
        void action.run(
          () =>
            deletePrivateResultAction({
              assessmentId,
              kind,
              expectedVersion: result.version,
            }),
          close,
        )
      }
    >
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="text-destructive"
        disabled={action.pending}
      >
        Remove mark
      </Button>
    </ConfirmAction>
  );
  if (tooEarly)
    return (
      <div className="flex flex-col items-start gap-2">
        <p className="text-muted-foreground">{tooEarly}</p>
        {remove}
        <ActionError error={action.error} />
      </div>
    );

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-end gap-2">
        <div className="w-[108px] space-y-1">
          <Label htmlFor={`result-state-${assessmentId}`} className="text-sm">
            Result
          </Label>
          <Select
            value={state}
            onValueChange={(value) => setState(value as "score" | "absent")}
          >
            <SelectTrigger
              id={`result-state-${assessmentId}`}
              className="w-full"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="score">Score</SelectItem>
              <SelectItem value="absent">Absent</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {state === "score" ? (
          <div className="w-[92px] space-y-1">
            <Label htmlFor={`result-score-${assessmentId}`} className="text-sm">
              {kind === "test" ? "Out of 20" : "Marks"}
            </Label>
            <Input
              id={`result-score-${assessmentId}`}
              inputMode="decimal"
              value={score}
              onChange={(event) => setScore(event.target.value)}
              placeholder="15.50"
              aria-label={
                kind === "test" ? "Score out of 20" : "Semester exam marks"
              }
            />
          </div>
        ) : null}
        <Button
          type="button"
          size="sm"
          onClick={save}
          disabled={action.pending}
        >
          {action.pending ? "Saving…" : "Save marks"}
        </Button>
        {remove || (
          <span className="text-muted-foreground pb-2 text-sm">
            Not saved yet
          </span>
        )}
      </div>
      <ActionError error={action.error} />
    </div>
  );
}

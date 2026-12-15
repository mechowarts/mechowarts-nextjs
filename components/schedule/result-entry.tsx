"use client";

import { useState } from "react";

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
import { savePrivateResultAction } from "@/lib/schedule/actions";
import { formatScoreCents } from "@/lib/schedule/average";
import type { PrivateResultView } from "@/lib/schedule/types";

import ActionError from "./action-error";
import { useScheduleAction } from "./use-schedule-action";

export default function ResultEntry({
  classTestId,
  result,
}: {
  classTestId: string;
  result: PrivateResultView | null;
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
    await action.run(() =>
      savePrivateResultAction({
        classTestId,
        state,
        score: state === "score" ? score : null,
        expectedVersion: result?.version ?? 0,
      }),
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-end gap-2">
        <div className="w-[108px] space-y-1">
          <Label htmlFor={`result-state-${classTestId}`} className="text-xs">
            Result
          </Label>
          <Select
            value={state}
            onValueChange={(value) => setState(value as "score" | "absent")}
          >
            <SelectTrigger
              id={`result-state-${classTestId}`}
              className="border-b-input w-full border-b px-2"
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
            <Label htmlFor={`result-score-${classTestId}`} className="text-xs">
              Out of 20
            </Label>
            <Input
              id={`result-score-${classTestId}`}
              inputMode="decimal"
              value={score}
              onChange={(event) => setScore(event.target.value)}
              placeholder="15.50"
              aria-label="Score out of 20"
            />
          </div>
        ) : null}
        <Button
          type="button"
          size="sm"
          onClick={save}
          disabled={action.pending}
        >
          Save
        </Button>
        {result ? (
          <span className="text-muted-foreground pb-2 text-xs">
            Saved {result.state === "absent" ? "as absent" : "score"}
          </span>
        ) : (
          <span className="text-muted-foreground pb-2 text-xs">
            Not saved yet
          </span>
        )}
      </div>
      <ActionError error={action.error} />
    </div>
  );
}

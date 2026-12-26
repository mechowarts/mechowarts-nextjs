"use client";

import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import ConfirmAction from "@/components/shared/confirm-action";
import { Button } from "@/components/ui/button";
import { giveEveryoneTheMark, markAgain } from "@/lib/championship/actions";

/** Questions changed since it was marked, so the marks may be out of date. */
export function MarkAgain({
  championship,
  changed,
}: {
  championship: string;
  changed: number;
}) {
  const action = useScheduleAction();
  return (
    <section
      aria-label="Correction"
      className="border-line grid justify-items-start gap-3 border-y py-4"
    >
      <p className="max-w-prose text-base">
        {changed === 1
          ? "1 question was changed after this was marked."
          : `${changed} questions were changed after this was marked.`}{" "}
        Marks and places can change. Nobody loses XP.
      </p>
      <Button
        variant="outline"
        disabled={action.pending}
        onClick={() => void action.run(() => markAgain(championship))}
      >
        {action.pending ? "Marking…" : "Mark everyone again"}
      </Button>
      <ActionError error={action.error} />
    </section>
  );
}

/** For a question that can't be saved: it counts as right for everyone. */
export function GiveTheMark({
  championship,
  question,
}: {
  championship: string;
  question: string;
}) {
  const action = useScheduleAction();
  return (
    <>
      <ConfirmAction
        tone="default"
        title="Give everyone the mark?"
        description="This question counts as right for everyone who took part, and the places are worked out again. You can’t take it back."
        confirm="Give the mark"
        onConfirm={() =>
          void action.run(() =>
            giveEveryoneTheMark({ id: championship, question }),
          )
        }
      >
        <Button variant="ghost" disabled={action.pending}>
          Give everyone the mark
        </Button>
      </ConfirmAction>
      <ActionError error={action.error} />
    </>
  );
}

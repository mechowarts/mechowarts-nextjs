"use client";

import { useId } from "react";
import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import ConfirmAction from "@/components/shared/confirm-action";
import { Button } from "@/components/ui/button";
import { undoFix } from "@/lib/questions/community";
import { reasons, type Reason } from "@/lib/questions/marking";
import type { Mistakes } from "@/lib/questions/practice";
import Gist from "./gist";

/** What students reported in their semester, and what was fixed lately. */
export default function MistakeList({ open, fixes }: Mistakes) {
  return (
    <>
      <section
        aria-labelledby="open-mistakes"
        className="grid grid-cols-1 gap-3"
      >
        <h2 id="open-mistakes" className="text-section">
          Waiting for someone to look
        </h2>
        {open.length ? (
          <ul className="border-line divide-line divide-y border-y">
            {open.map(({ id, body, course, reasons: wrong, yours }) => (
              <li
                key={id}
                className="hover:bg-muted relative grid gap-1 py-4 lg:px-2"
              >
                <Gist id={id} body={body} />
                <p className="text-muted-foreground text-sm">
                  {[
                    course,
                    ...wrong.map((reason) => reasons[reason as Reason]),
                    yours && "Reported by you",
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground max-w-prose text-base">
            Nothing right now. If a question looks wrong, report it from its
            page.
          </p>
        )}
      </section>
      <Changes
        title="Fixed lately"
        changes={fixes.filter((fix) => fix.fixed)}
      />
      {/* Only for whoever looks after the course, who can undo them. */}
      <Changes
        title="Changed lately"
        changes={fixes.filter((fix) => !fix.fixed)}
      />
    </>
  );
}

type Change = Mistakes["fixes"][number];

function Changes({ title, changes }: { title: string; changes: Change[] }) {
  const heading = useId();
  if (!changes.length) return null;
  return (
    <section aria-labelledby={heading} className="grid grid-cols-1 gap-3">
      <h2 id={heading} className="text-section">
        {title}
      </h2>
      <ul className="border-line divide-line divide-y border-y">
        {changes.map((change) => (
          <Changed key={change.id} change={change} />
        ))}
      </ul>
    </section>
  );
}

function Changed({ change: fix }: { change: Change }) {
  const action = useScheduleAction();
  return (
    <li className="hover:bg-muted relative flex items-center gap-4 py-4 lg:px-2">
      <div className="grid min-w-0 flex-1 gap-1">
        <Gist id={fix.questionId} body={fix.body} />
        <p className="text-muted-foreground text-sm wrap-anywhere">
          {[fix.course, fix.by, fix.note].filter(Boolean).join(" · ")}
          {fix.undone && " · Undone"}
        </p>
        <ActionError error={action.error} />
      </div>
      {fix.canUndo && (
        <ConfirmAction
          title={fix.fixed ? "Undo this fix?" : "Undo this change?"}
          description={
            fix.fixed
              ? "The question goes back to what it was, and the fix earns no XP. A report that it answered opens again."
              : "The question goes back to what it was."
          }
          confirm="Undo"
          onConfirm={() => void action.run(() => undoFix(fix.id))}
        >
          <Button
            variant="outline"
            size="sm"
            className="relative"
            disabled={action.pending}
          >
            Undo
          </Button>
        </ConfirmAction>
      )}
    </li>
  );
}

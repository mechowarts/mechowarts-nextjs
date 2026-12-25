"use client";
import ConfirmAction from "@/components/shared/confirm-action";
import { useActionState, useRef } from "react";
import { Ban } from "lucide-react";
import { reviewRoll } from "@/lib/roll-actions";
import { Button } from "@/components/ui/button";

export default function RollReview({
  id,
  approved,
  hasRole = false,
}: {
  id: string;
  approved: boolean;
  hasRole?: boolean;
}) {
  const [error, submit, busy] = useActionState(reviewRoll, "");
  const submitButton = useRef<HTMLButtonElement>(null);
  const label = approved ? "Revoke login" : "Reject";
  return (
    <form
      action={submit}
      className={
        "flex flex-wrap items-center gap-2" + (approved ? "" : " *:flex-1")
      }
    >
      <input type="hidden" name="id" value={id} />
      {!approved && (
        <Button size="sm" disabled={busy} name="decision" value="approve">
          Approve
        </Button>
      )}
      <button
        type="submit"
        hidden
        formNoValidate
        ref={submitButton}
        name="decision"
        value={approved ? "revoke" : "reject"}
      />
      <ConfirmAction
        title={approved ? "Revoke this login?" : "Reject this request?"}
        description={
          approved
            ? "This ends all sessions. Registering again creates a new account without the previous marks." +
              (hasRole
                ? " Their role stays with the roll number until an administrator removes it."
                : "")
            : "The student will need to request access again."
        }
        confirm={label}
        onConfirm={() => submitButton.current?.click()}
      >
        <Button
          type="button"
          size="sm"
          variant={approved ? "ghost" : "outline"}
          className="text-danger"
          disabled={busy}
        >
          {approved && <Ban aria-hidden />}
          {label}
        </Button>
      </ConfirmAction>
      {error && (
        <p role="alert" className="text-destructive basis-full text-sm">
          {error}
        </p>
      )}
    </form>
  );
}

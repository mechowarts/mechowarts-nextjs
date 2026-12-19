"use client";
import { useActionState } from "react";
import { reviewRoll } from "@/lib/roll-actions";
import { Button } from "@/components/ui/button";

export default function RollReview({
  id,
  approved,
}: {
  id: string;
  approved: boolean;
}) {
  const [error, submit, busy] = useActionState(reviewRoll, "");
  return (
    <form action={submit} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="id" value={id} />
      {!approved && (
        <Button size="sm" disabled={busy} name="decision" value="approve">
          Approve
        </Button>
      )}
      <Button
        size="sm"
        variant="destructive"
        disabled={busy}
        formNoValidate
        onClick={(e) => {
          if (
            !window.confirm(
              approved
                ? "Revoke this login and end its sessions? Re-registration creates a new account without previous marks."
                : "Reject this request? The student may apply again.",
            )
          )
            e.preventDefault();
        }}
        name="decision"
        value={approved ? "revoke" : "reject"}
      >
        {approved ? "Revoke" : "Reject"}
      </Button>
      {error && (
        <p role="alert" className="text-destructive w-full text-sm">
          {error}
        </p>
      )}
    </form>
  );
}

"use client";
import ConfirmAction from "@/components/shared/confirm-action";
import { useActionState, useRef } from "react";
import { Ban, Trash2 } from "lucide-react";
import { reviewRoll } from "@/lib/roll-actions";
import { decisionIssue, type RollDecision } from "@/lib/roll-rules";
import { listed } from "@/lib/schedule/names";
import type { RegisteredUser } from "@/lib/student-directory";
import { Button } from "@/components/ui/button";

export default function RollReview({
  user: { name, roll, google, account },
  admin,
  own = false,
  roles = [],
  onDeleted,
}: {
  user: RegisteredUser;
  admin: boolean;
  own?: boolean;
  /** What the roll is, such as "class representative". */
  roles?: string[];
  onDeleted?: () => void;
}) {
  const [error, submit, busy] = useActionState(
    async (previous: string, form: FormData) => {
      const issue = await reviewRoll(previous, form);
      if (!issue && form.get("decision") === "delete") onDeleted?.();
      return issue;
    },
    "",
  );
  const submitButton = useRef<HTMLButtonElement>(null);
  if (!account) return null;
  const may = (decision: RollDecision) =>
    !decisionIssue(decision, account, { admin, own });
  const role = listed(roles);
  const after = google
    ? ` They can still sign in with Google${role && ` and stay ${role}`}.`
    : role && ` Their role as ${role} is taken away too.`;
  const words = {
    revoke: {
      label: "Take away approval",
      title: "Take away the approval of " + name + "?",
      description:
        "They are signed out everywhere and have to wait for approval again. Their marks and progress stay, and you can approve them again at any time." +
        (google ? " They can still sign in with Google." : "") +
        (role
          ? " Their role stays with the roll number until an administrator removes it."
          : ""),
    },
    reject: {
      label: "Reject",
      title: "Reject " + name + "?",
      description:
        "This removes the request for roll " +
        roll +
        ". The student can ask again." +
        after,
    },
    delete: {
      label: "Delete account",
      title: "Delete the account of " + name + "?",
      description:
        "Marks, progress and messages stay with roll " +
        roll +
        ". Whoever registers this roll next gets them, so check who it is before anyone approves them." +
        after,
    },
  };
  // At most one of them, since each needs the one before it.
  const against = (["revoke", "reject", "delete"] as const).find(may);
  if (!against && !may("approve")) return null;
  return (
    <form
      action={submit}
      className={
        "flex flex-wrap items-center gap-2" +
        (account.approved ? "" : " *:flex-1")
      }
    >
      <input type="hidden" name="id" value={account.id} />
      {may("approve") && (
        <Button size="sm" disabled={busy} name="decision" value="approve">
          {account.used ? "Approve again" : "Approve"}
        </Button>
      )}
      {against && (
        <>
          <button
            type="submit"
            hidden
            formNoValidate
            ref={submitButton}
            name="decision"
            value={against}
          />
          <ConfirmAction
            title={words[against].title}
            description={words[against].description}
            confirm={words[against].label}
            onConfirm={() => submitButton.current?.click()}
          >
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="text-danger"
              disabled={busy}
            >
              {against === "revoke" && <Ban aria-hidden />}
              {against === "delete" && <Trash2 aria-hidden />}
              {words[against].label}
            </Button>
          </ConfirmAction>
        </>
      )}
      {error && (
        <p role="alert" className="text-destructive basis-full text-sm">
          {error}
        </p>
      )}
    </form>
  );
}

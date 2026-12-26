"use client";
import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import ConfirmAction from "@/components/shared/confirm-action";
import { Ban, Trash2 } from "lucide-react";
import type { OpenSale } from "@/lib/notes/buyers";
import { reviewRoll } from "@/lib/roll-actions";
import { decisionIssue, type RollDecision } from "@/lib/roll-rules";
import { counted, listed } from "@/lib/schedule/names";
import type { RegisteredUser } from "@/lib/student-directory";
import { Button } from "@/components/ui/button";

type Props = {
  user: RegisteredUser;
  admin: boolean;
  own?: boolean;
  /** What the roll is, such as "class representative". */
  roles?: string[];
  /** Their paid notes, when only this account can answer a buyer. */
  sales?: OpenSale[];
  onDeleted?: () => void;
};

/** Starts again once the account is not what it was, without the old error. */
export default function RollReview(props: Props) {
  const { account } = props.user;
  return (
    account && (
      <Review
        key={[account.id, account.approved, account.used].join()}
        {...props}
        account={account}
      />
    )
  );
}

function Review({
  user: { name, roll, google },
  account,
  admin,
  own = false,
  roles = [],
  sales = [],
  onDeleted,
}: Props & { account: NonNullable<RegisteredUser["account"]> }) {
  const { error, pending, run } = useScheduleAction();
  const decide = (decision: RollDecision) =>
    void run(
      () => reviewRoll({ id: account.id, decision }),
      () => decision === "delete" && onDeleted?.(),
    );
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
          : "") +
        aboutSales(sales, "revoke"),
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
        after +
        aboutSales(sales, "delete"),
    },
  };
  // At most one of them, since each needs the one before it.
  const against = (["revoke", "reject", "delete"] as const).find(may);
  if (!against && !may("approve")) return null;
  return (
    <div className="grid gap-2">
      {/* Somebody else was faster, so neither button can work any more. */}
      {!error?.stale && (
        <div className="flex flex-wrap gap-2 *:flex-1">
          {may("approve") && (
            <Button
              size="sm"
              disabled={pending}
              onClick={() => decide("approve")}
            >
              {account.used ? "Approve again" : "Approve"}
            </Button>
          )}
          {against && (
            <ConfirmAction
              title={words[against].title}
              description={words[against].description}
              confirm={words[against].label}
              onConfirm={() => decide(against)}
            >
              <Button
                size="sm"
                variant="outline"
                className="text-danger"
                disabled={pending}
              >
                {against === "revoke" && <Ban aria-hidden />}
                {against === "delete" && <Trash2 aria-hidden />}
                {words[against].label}
              </Button>
            </ConfirmAction>
          )}
        </div>
      )}
      <ActionError error={error} />
    </div>
  );
}

/** What it means for their paid notes that nobody can answer a buyer. */
function aboutSales(sales: OpenSale[], decision: "revoke" | "delete") {
  const titles = sales
    .filter(({ onSale }) => onSale)
    .map(({ title }) => `“${title}”`);
  const waiting = sales.reduce((sum, sale) => sum + sale.waiting, 0);
  const one = titles.length === 1;
  const names = listed(
    titles.length > 3
      ? [...titles.slice(0, 2), titles.length - 2 + " more notes"]
      : titles,
  );
  return (
    (!titles.length
      ? ""
      : decision === "revoke"
        ? ` ${names} ${one ? "is" : "are"} on sale. Nobody can buy ${one ? "it" : "them"} until this student can sign in again, and whoever bought ${one ? "it" : "them"} can still read ${one ? "it" : "them"}.`
        : ` ${names} ${one ? "stays" : "stay"} too, and ${one ? "is" : "are"} on sale again once somebody with this roll is approved.`) +
    (waiting
      ? ` ${counted(waiting, "student")} paid and still ${waiting === 1 ? "waits" : "wait"} for an answer.`
      : "")
  );
}

export type RollDecision = "approve" | "revoke" | "reject" | "delete";
export interface RollState {
  approved: boolean;
  /** It was approved once, so there are marks and messages behind it. */
  used: boolean;
}

/** Why someone may not do this to a roll account, or "" when they may. */
export function decisionIssue(
  decision: RollDecision,
  { approved, used }: RollState,
  by: { admin: boolean; own: boolean },
) {
  switch (decision) {
    case "approve":
      return approved ? "This student is already approved." : "";
    case "revoke":
      if (by.own) return "You can’t take away your own approval.";
      return approved ? "" : "This student is not approved any more.";
    case "reject":
      if (approved) return "This student is already approved.";
      return used
        ? "This account was used before. Only the administrator can delete it."
        : "";
    case "delete":
      if (!by.admin) return "Only the administrator can delete an account.";
      if (by.own) return "You can’t delete your own account.";
      return approved
        ? "Take away the approval before you delete the account."
        : "";
    default:
      return "Choose an action.";
  }
}

/** A new request. Somebody whose approval was taken away does not wait here. */
export const isWaiting = (user: { account: RollState | null }) =>
  !!user.account && !user.account.approved && !user.account.used;

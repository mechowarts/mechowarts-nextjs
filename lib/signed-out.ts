/** For somebody who was signed in when they opened the page. */
export const SIGNED_OUT =
  "You were signed out. Sign in again in another tab, then try again here. What you typed stays on this page.";

/** Says why nothing was saved for somebody without an approved account. */
export function whyNoAccess(session: { pendingApproval: boolean } | null) {
  if (!session) return SIGNED_OUT;
  return session.pendingApproval
    ? "Your account is not approved at the moment. Ask your class representative or an administrator."
    : "Sign in with your RUET student account to do this.";
}

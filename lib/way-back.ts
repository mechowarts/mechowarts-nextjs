const HOME = "/dashboard";
/** What Clerk calls the page someone comes from. We use the same name. */
const PARAM = "redirect_url";

/**
 * The page someone wanted before they had to sign in. Anyone can write this
 * address into a link, so only its path is kept, and only when it is a page of
 * the dashboard. Whatever site it names, they never leave this one.
 */
export function wayBack(address: unknown) {
  // The browser's own rules decide where "/\x" or "/dashboard/../x" would go.
  const site = "https://mechowarts.invalid";
  if (typeof address !== "string" || !URL.canParse(address, site)) return HOME;
  const { pathname, search } = new URL(address, site);
  return pathname === HOME || pathname.startsWith(HOME + "/")
    ? pathname + search
    : HOME;
}

/** A step of signing in, which carries the way back with it. */
export const withWayBack = (step: string, back: string) =>
  back === HOME
    ? step
    : step +
      (step.includes("?") ? "&" : "?") +
      PARAM +
      "=" +
      encodeURIComponent(back);

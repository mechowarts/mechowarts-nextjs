/**
 * Guest access runs as its own copy of the app, on its own database of made-up
 * people. It has no Clerk keys, so it cannot reach a real student. Where the keys
 * exist, as on the live site, it stays off. Read it on the server only.
 */
export const guestMode = () =>
  process.env.GUEST_DEMO === "on" && !process.env.CLERK_SECRET_KEY;

/** The dashboard pages a guest may open. Everything else stays closed. */
const OPEN = [
  "/dashboard",
  "/dashboard/theories",
  "/dashboard/sessionals",
  "/dashboard/semesters",
  "/dashboard/report-cover",
  "/dashboard/pomodoro",
  "/dashboard/pomodoro/stats",
  "/dashboard/leagues",
  "/dashboard/schedule/class-routine",
  "/dashboard/schedule/exam-schedule",
];
export const openToGuests = (pathname: string) =>
  OPEN.includes(pathname.replace(/(.)\/$/, "$1"));

export const NOT_FOR_GUESTS = "Guests can’t do this. Sign in as a student.";

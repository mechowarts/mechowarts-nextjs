"use client";
import { create } from "zustand";

export type FocusSession = {
  id: string;
  courseId: string | null;
  minutes: number;
  endsAt: Date | null;
  pausedMs: number | null;
};

/** What the server said about the timer, and when it said it. */
export type FocusSnapshot = { session: FocusSession | null; now: number };

export const BREAK_MS = 5 * 60_000;
const BREAK_KEY = "mechowarts:focus-break";
const CHOICE_KEY = "mechowarts:focus-choice";

export const LENGTHS = [15, 25, 50] as const;
/** What the student studied last, and for how long. */
export type FocusChoice = {
  minutes: (typeof LENGTHS)[number];
  courseId: string | null;
};

type FocusState = {
  /** Server time of the newest snapshot. Zero until the browser has one. */
  asOf: number;
  session: FocusSession | null;
  breakEndsAt: number | null;
  choice: FocusChoice | null;
  /** The countdown that just reached zero, until the next one starts. */
  finished: "focus" | "break" | null;
  /**
   * The session that reached zero here. When this device's clock runs ahead,
   * the server still calls it running, and counting it down again would loop.
   */
  endedId: string | null;
  sync: (snapshot: FocusSnapshot) => void;
  setBreak: (endsAt: number | null) => void;
  choose: (choice: FocusChoice) => void;
  finish: (kind: "focus" | "break") => void;
};

// One timer for the whole dashboard, so the sidebar, the tab title and the
// Pomodoro page always agree, even when a page is reused from the router cache.
export const useFocus = create<FocusState>()((set) => ({
  asOf: 0,
  session: null,
  breakEndsAt: null,
  choice: null,
  finished: null,
  endedId: null,
  sync: ({ session, now }) =>
    set((state) => {
      if (now <= state.asOf) return state;
      const running = session?.id === state.endedId ? null : session;
      return {
        asOf: now,
        session: running,
        finished: running ? null : state.finished,
      };
    }),
  setBreak: (breakEndsAt) => {
    saveBreak(breakEndsAt);
    set(breakEndsAt ? { breakEndsAt, finished: null } : { breakEndsAt });
  },
  choose: (choice) => {
    try {
      localStorage.setItem(CHOICE_KEY, JSON.stringify(choice));
    } catch {
      // Without storage it is remembered until the page is reloaded.
    }
    set({ choice });
  },
  finish: (finished) => {
    if (finished === "break") {
      saveBreak(null);
      set({ breakEndsAt: null, finished });
    } else
      set((state) => ({
        session: null,
        finished,
        endedId: state.session?.id ?? state.endedId,
      }));
  },
}));

function saveBreak(endsAt: number | null) {
  try {
    if (endsAt) localStorage.setItem(BREAK_KEY, String(endsAt));
    else localStorage.removeItem(BREAK_KEY);
  } catch {
    // Without storage the break still runs until the page is reloaded.
  }
}

/** A break only lives in this browser, so it survives a reload here. */
export function restoreBreak() {
  let endsAt = 0;
  try {
    endsAt = Number(localStorage.getItem(BREAK_KEY));
  } catch {}
  if (endsAt > Date.now() && endsAt <= Date.now() + BREAK_MS)
    useFocus.setState({ breakEndsAt: endsAt });
}

/** The last choice, so the next session starts the same way. */
export function restoreChoice() {
  if (useFocus.getState().choice) return;
  try {
    const saved = JSON.parse(localStorage.getItem(CHOICE_KEY) ?? "null");
    if (LENGTHS.includes(saved?.minutes))
      useFocus.setState({
        choice: {
          minutes: saved.minutes,
          courseId: typeof saved.courseId === "string" ? saved.courseId : null,
        },
      });
  } catch {}
}

/** Uses the server's snapshot until the browser has a newer one. */
export function useFocusSession({ session, now }: FocusSnapshot) {
  const state = useFocus();
  if (state.asOf >= now) return state.session;
  return session?.id === state.endedId ? null : session;
}

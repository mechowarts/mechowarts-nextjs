"use client";

import {
  useEffect,
  useEffectEvent,
  useState,
  useSyncExternalStore,
} from "react";
import type { ActionResult } from "@/lib/schedule/types";
import { serverTime } from "@/lib/use-server-time";

/** How long to wait before sending again without a connection. */
const RETRY_MS = 4000;
/** When the connection breaks off, a request can hang and never fail. */
const LONGEST_MS = 10_000;
const KEY = "answers:";

/** What was given, by the number of the question. An empty one is taken back. */
export type Given = [n: number, answer: string][];
/** Everything the server has of a paper, and its time. */
type Saved = { now: number; answers: Given };

type View = {
  answers: ReadonlyMap<number, string>;
  /** The server can't be reached. */
  stuck: boolean;
  /** Nothing more is taken: what the server said, and how many came too late. */
  closed: { reason: string; lost: number } | null;
};

/** Answers that never left the device, also after a reload or in another tab. */
function readUnsent(id: string): Given {
  try {
    const kept = JSON.parse(localStorage.getItem(KEY + id) ?? "[]");
    return Array.isArray(kept) ? kept : [];
  } catch {
    return [];
  }
}
/** Whether the browser keeps them. Some don't. */
function keepUnsent(id: string, unsent: ReadonlyMap<number, string>) {
  try {
    if (unsent.size)
      localStorage.setItem(KEY + id, JSON.stringify([...unsent]));
    else localStorage.removeItem(KEY + id);
    return true;
  } catch {
    return false;
  }
}

/** What the server says, or nothing when it can't be reached. */
const reach = <T>(request: Promise<T>) =>
  Promise.race([
    request,
    new Promise<null>((give) => setTimeout(() => give(null), LONGEST_MS)),
  ]).catch(() => null);

/** One paper, for as long as this tab is open. */
function newPaper(id: string) {
  /** What the server doesn't have yet, the same in every tab. */
  let waiting = new Map(readUnsent(id));
  let shared = true;
  const watching = new Set<() => void>();
  let view: View = { answers: new Map(), stuck: false, closed: null };
  /** The server's time when `view` was last right. */
  let knownAt = -Infinity;
  let sending: Promise<boolean> | undefined;

  function show(change: Partial<View>) {
    view = { ...view, ...change };
    watching.forEach((look) => look());
  }
  /** Another tab may have kept or sent some meanwhile. */
  function readWaiting() {
    if (shared) waiting = new Map(readUnsent(id));
  }
  function arrived(batch: Given) {
    readWaiting();
    // One that changed again meanwhile goes with the next batch.
    for (const [n, answer] of batch)
      if (waiting.get(n) === answer) waiting.delete(n);
    shared = keepUnsent(id, waiting);
  }
  function close(reason = "") {
    const lost = waiting.size;
    waiting.clear();
    keepUnsent(id, waiting);
    show({ closed: { reason, lost }, stuck: false });
  }

  type Save = (answers: Given) => Promise<ActionResult<Saved>>;
  /** Whether everything arrived. */
  async function sendAll(save: Save) {
    do {
      readWaiting();
      const batch = [...waiting];
      const result = await reach(save(batch));
      if (result?.ok && result.data) {
        arrived(batch);
        const { now, answers } = result.data;
        knownAt = serverTime(now);
        show({ answers: new Map([...answers, ...waiting]), stuck: false });
      } else if (result?.stale) {
        close(result.error);
        return false;
      } else {
        show({ stuck: true });
        return false;
      }
    } while (waiting.size);
    return true;
  }

  return {
    see: () => view,
    watch(look: () => void) {
      watching.add(look);
      return () => void watching.delete(look);
    },
    /** What a page says. It counts unless this tab knows something newer. */
    read(saved: Given, now: number) {
      const newer = now > knownAt;
      if (newer) knownAt = serverTime(now);
      readWaiting();
      const answers = newer ? saved : view.answers;
      view = { ...view, answers: new Map([...answers, ...waiting]) };
    },
    /** Another tab kept or sent an answer. */
    look() {
      readWaiting();
      show({ answers: new Map([...view.answers, ...waiting]) });
    },
    /** Sends what waits, one batch after another so an old one can't be last. */
    send(save: Save) {
      if (view.closed) return Promise.resolve(false);
      sending ??= sendAll(save).finally(() => (sending = undefined));
      return sending;
    },
    answer(n: number, value: string) {
      readWaiting();
      waiting.set(n, value);
      shared = keepUnsent(id, waiting);
      knownAt = serverTime(knownAt);
      show({ answers: new Map(view.answers).set(n, value) });
    },
    /** Hands it in with what still waits. Says why when that went wrong. */
    async finish(hand: (rest: Given) => Promise<ActionResult<unknown>>) {
      await sending;
      if (view.closed) return null;
      readWaiting();
      const rest = [...waiting];
      const result = await reach(hand(rest));
      if (result?.ok) {
        arrived(rest);
        close("You have handed in your answers already.");
      } else if (result?.stale) close(result.error);
      else if (!result) show({ stuck: true });
      return result?.error ?? null;
    },
  };
}

/**
 * The papers this tab has opened. Without them, coming back to a running paper
 * would show it as the router remembers it: as it was when it was first opened.
 */
export const papers = new Map<string, ReturnType<typeof newPaper>>();

function open(id: string, saved: Given, now: number) {
  const paper = papers.get(id) ?? newPaper(id);
  papers.set(id, paper);
  paper.read(saved, now);
  return paper;
}

/**
 * The answers of a running paper. Each is sent at once. Without a connection
 * they wait on the device and are sent again until they arrive.
 */
export default function useAnswers({
  id,
  saved,
  now,
  save,
  finish,
}: {
  /** Nobody else and no other test may have the same one. */
  id: string;
  /** The answers in the page, and the server's time when it was written. */
  saved: Given;
  now: number;
  save: (answers: Given) => Promise<ActionResult<Saved>>;
  finish: (rest: Given) => Promise<ActionResult<unknown>>;
}) {
  const [first] = useState(() => ({
    view: { answers: new Map(saved), stuck: false, closed: null } as View,
    // The server has no tab to remember anything for.
    paper: typeof window === "undefined" ? null : open(id, saved, now),
  }));
  const { paper } = first;
  const { answers, stuck, closed } = useSyncExternalStore(
    paper?.watch ?? (() => () => {}),
    paper?.see ?? (() => first.view),
    () => first.view,
  );
  const [handing, setHanding] = useState(false);
  const [refused, setRefused] = useState<{ why: string | null } | null>(null);
  const send = () => paper!.send(save);

  const ask = useEffectEvent(() => void send());
  useEffect(() => {
    // The page may be an old copy, and another device may have gone on.
    ask();
    const online = () => ask();
    // A sleeping phone stops the clock, so it asks for the time when it wakes.
    const wake = () => {
      if (!document.hidden) ask();
    };
    const other = ({ key }: StorageEvent) => {
      if (key === KEY + id) paper!.look();
    };
    window.addEventListener("online", online);
    window.addEventListener("storage", other);
    document.addEventListener("visibilitychange", wake);
    return () => {
      window.removeEventListener("online", online);
      window.removeEventListener("storage", other);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [id, paper]);
  useEffect(() => {
    if (!stuck) return;
    const timer = setInterval(() => ask(), RETRY_MS);
    return () => clearInterval(timer);
  }, [stuck]);

  return {
    answers,
    stuck,
    closed,
    handing,
    /** One line about what went wrong, for as long as it is true. */
    note: stuck
      ? refused
        ? "No connection, so it is not handed in yet. Your answers are kept here. Try again when you are online."
        : "No connection. Your answers are kept here and sent by themselves."
      : (refused?.why ?? null),
    /** It asks the student to do something. */
    urgent: !!refused,
    answer(n: number, value: string) {
      paper!.answer(n, value);
      void send();
    },
    /** Whether the server has everything. */
    send,
    async handIn() {
      setRefused(null);
      setHanding(true);
      const why = await paper!.finish(finish);
      setHanding(false);
      if (!paper!.see().closed) setRefused({ why });
    },
  };
}

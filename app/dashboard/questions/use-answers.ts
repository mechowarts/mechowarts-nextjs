"use client";

import {
  useEffect,
  useEffectEvent,
  useState,
  useSyncExternalStore,
} from "react";
import { saveAnswers } from "@/lib/championship/actions";
import { saveMockAnswers } from "@/lib/questions/mock";
import type { ActionResult } from "@/lib/schedule/types";
import { serverTime } from "@/lib/use-server-time";

/** How long to wait before sending again without a connection. */
const RETRY_MS = 4000;
/** When the connection breaks off, a request can hang and never fail. */
const LONGEST_MS = 10_000;
const KEY = "answers:";
const LATE = "late:";

/** A paper on this device. It ends with the roll of whose it is. */
export type PaperId =
  `test ${string} ${string}` | `championship ${string} ${string}`;
/** What was given, by the number of the question. An empty one is taken back. */
export type Given = [n: number, answer: string][];
/** Everything the server has of a paper, and its time. */
type Saved = { now: number; answers: Given };
/**
 * What the server doesn't have yet: the answer, and before it what stood there
 * since the server was last heard. That tells whose answer is newer.
 */
type Waiting = Map<number, [answer: string, ...before: string[]]>;

type View = {
  answers: ReadonlyMap<number, string>;
  /** The server can't be reached. */
  stuck: boolean;
  /** Nothing more is taken, and what the server said. */
  closed: string | null;
  /** How many answers came too late. */
  late: number;
};

/** Answers that never left the device, also after a reload or in another tab. */
function readUnsent(id: string): Waiting {
  try {
    return new Map(JSON.parse(localStorage.getItem(KEY + id) ?? "[]"));
  } catch {
    return new Map();
  }
}
/** Whether the browser keeps them. Some don't. */
function keepUnsent(id: string, unsent: Waiting) {
  try {
    if (unsent.size)
      localStorage.setItem(KEY + id, JSON.stringify([...unsent]));
    else localStorage.removeItem(KEY + id);
    return true;
  } catch {
    return false;
  }
}

/** The result says it too, whenever it is opened. */
function readLate(id: string) {
  try {
    return Number(localStorage.getItem(LATE + id));
  } catch {
    return 0;
  }
}
function keepLate(id: string, late: number) {
  try {
    localStorage.setItem(LATE + id, String(late));
  } catch {}
}

/** What the server says, or nothing when it can't be reached. */
const reach = <T>(request: Promise<T>) =>
  Promise.race([
    request,
    new Promise<null>((give) => setTimeout(() => give(null), LONGEST_MS)),
  ]).catch(() => null);

/** One paper, for as long as this tab is open. */
function newPaper(id: PaperId) {
  const [kind, name, roll] = id.split(" ");
  const save = (answers: Given): Promise<ActionResult<Saved>> =>
    kind === "test"
      ? saveMockAnswers({ id: name, answers })
      : saveAnswers({ day: name, roll, answers });
  /** The same in every tab. */
  let waiting = readUnsent(id);
  let shared = true;
  const watching = new Set<() => void>();
  let view: View = {
    answers: new Map(),
    stuck: false,
    closed: null,
    late: readLate(id),
  };
  /** The server's time when `view` was last right. */
  let knownAt = -Infinity;
  /** The server was heard, and nothing waited since. */
  let inStep = false;
  let sending: Promise<boolean> | undefined;

  function show(change: Partial<View>) {
    view = { ...view, ...change };
    watching.forEach((look) => look());
  }
  /** Another tab may have kept or sent some meanwhile. */
  function readWaiting() {
    if (shared) waiting = readUnsent(id);
  }
  const unsent = (): Given => [...waiting].map(([n, [answer]]) => [n, answer]);
  function arrived(batch: Given) {
    readWaiting();
    // One that changed again meanwhile goes with the next batch.
    for (const [n, answer] of batch)
      if (waiting.get(n)?.[0] === answer) waiting.delete(n);
    shared = keepUnsent(id, waiting);
  }
  /** What another device sent meanwhile stays, and the old one here goes. */
  function dropOlder(batch: Given, saved: Given) {
    const theirs = new Map(saved);
    arrived(
      batch.filter(([n]) => !waiting.get(n)?.includes(theirs.get(n) ?? "")),
    );
  }
  function close(reason = "The time is up.") {
    const late = waiting.size || view.late;
    if (waiting.size) keepLate(id, late);
    waiting.clear();
    keepUnsent(id, waiting);
    show({ closed: reason, late, stuck: false });
  }

  /** Whether everything arrived. */
  async function sendAll() {
    do {
      readWaiting();
      const batch = unsent();
      // What had to wait is only sent after looking at what the server has.
      const result = await reach(save(inStep ? batch : []));
      if (result?.ok && result.data) {
        const { now, answers } = result.data;
        if (inStep) arrived(batch);
        else dropOlder(batch, answers);
        inStep = true;
        knownAt = serverTime(now);
        show({ answers: new Map([...answers, ...unsent()]), stuck: false });
      } else if (result?.stale) {
        close(result.error);
        return false;
      } else {
        inStep = false;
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
      view = { ...view, answers: new Map([...answers, ...unsent()]) };
    },
    /** Another tab kept or sent an answer. */
    look() {
      readWaiting();
      show({ answers: new Map([...view.answers, ...unsent()]) });
    },
    /** Sends what waits, one batch after another so an old one can't be last. */
    send() {
      if (view.closed) return Promise.resolve(false);
      sending ??= sendAll().finally(() => (sending = undefined));
      return sending;
    },
    answer(n: number, value: string) {
      // A box that was still being typed in saves when its page goes.
      if (view.closed) return;
      readWaiting();
      const before = waiting.get(n) ?? [view.answers.get(n) ?? ""];
      waiting.set(n, [value, ...before.filter((old) => old !== value)]);
      shared = keepUnsent(id, waiting);
      knownAt = serverTime(knownAt);
      show({ answers: new Map(view.answers).set(n, value) });
    },
    /** Hands it in with what still waits. Says why when that went wrong. */
    async finish(hand: (rest: Given) => Promise<ActionResult<unknown>>) {
      await sending;
      if (view.closed) return null;
      readWaiting();
      const rest = unsent();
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
export const papers = new Map<PaperId, ReturnType<typeof newPaper>>();

function paperOf(id: PaperId) {
  const paper = papers.get(id) ?? newPaper(id);
  papers.set(id, paper);
  return paper;
}
function open(id: PaperId, saved: Given, now: number) {
  const paper = paperOf(id);
  paper.read(saved, now);
  return paper;
}

/** Sends what waits here of this student's papers, whether one is open or not. */
export function sendWaiting(roll: string) {
  let kept: string[] = [];
  try {
    kept = Object.keys(localStorage);
  } catch {}
  for (const key of kept)
    if (key.startsWith(KEY) && key.endsWith(" " + roll))
      void paperOf(key.slice(KEY.length) as PaperId).send();
}

/** How many answers of a paper came too late to count. */
export function useLate(id: PaperId) {
  // The server has no tab to remember anything for.
  const [paper] = useState(() =>
    typeof window === "undefined" ? null : paperOf(id),
  );
  return useSyncExternalStore(
    paper?.watch ?? (() => () => {}),
    () => paper?.see().late ?? 0,
    () => 0,
  );
}

/**
 * The answers of a running paper. Each is sent at once. Without a connection
 * they wait on the device and are sent again until they arrive.
 */
export default function useAnswers({
  id,
  saved,
  now,
  finish,
}: {
  id: PaperId;
  /** The answers in the page, and the server's time when it was written. */
  saved: Given;
  now: number;
  finish: (rest: Given) => Promise<ActionResult<unknown>>;
}) {
  const [first] = useState(() => ({
    view: {
      answers: new Map(saved),
      stuck: false,
      closed: null,
      late: 0,
    } as View,
    // The server has no tab to remember anything for.
    paper: typeof window === "undefined" ? null : open(id, saved, now),
  }));
  const { paper } = first;
  const { answers, stuck, closed, late } = useSyncExternalStore(
    paper?.watch ?? (() => () => {}),
    paper?.see ?? (() => first.view),
    () => first.view,
  );
  const [handing, setHanding] = useState(false);
  const [refused, setRefused] = useState<{ why: string | null } | null>(null);
  const send = () => paper!.send();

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
    late,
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

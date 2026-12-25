"use client";

import { useSyncExternalStore } from "react";

// Kept on the device: the menus sit in other places on a phone and a laptop.
const KEY = "page-guides";
const CHANGED = "page-guides-changed";
type Saved = { off: boolean; seen: string[] };
const fresh: Saved = { off: false, seen: [] };
// Used when the browser refuses to store anything.
let memory = "";

function read() {
  try {
    return localStorage.getItem(KEY) ?? memory;
  } catch {
    return memory;
  }
}
function parse(text: string): Saved {
  try {
    const { off, seen } = JSON.parse(text);
    return { off: off === true, seen: Array.isArray(seen) ? seen : [] };
  } catch {
    return fresh;
  }
}
function save(next: Saved) {
  const text = JSON.stringify(next);
  try {
    localStorage.setItem(KEY, text);
    memory = "";
  } catch {
    memory = text;
  }
  window.dispatchEvent(new Event(CHANGED));
}

function subscribe(changed: () => void) {
  window.addEventListener(CHANGED, changed);
  window.addEventListener("storage", changed);
  return () => {
    window.removeEventListener(CHANGED, changed);
    window.removeEventListener("storage", changed);
  };
}

/** Whether guides are on, and which pages have already shown theirs. */
export function useGuides(): Saved {
  return parse(useSyncExternalStore(subscribe, read, () => ""));
}
export function guideSeen(name: string) {
  const saved = parse(read());
  save({ ...saved, seen: [...new Set([...saved.seen, name])] });
}
/** Turning guides on again also shows every one of them again. */
export function setGuides(on: boolean) {
  save(on ? fresh : { ...parse(read()), off: true });
}

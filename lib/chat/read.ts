"use client";
import { create } from "zustand";
import { threadFor, type ChatMessage } from "./model";

/** The newest message this browser has shown in each conversation. */
export const useChatRead = create<{ read: Record<string, number> | null }>()(
  () => ({ read: null }),
);

const key = (me: string) => "mechowarts:chat-read:" + me;

function save(me: string, read: Record<string, number>) {
  try {
    localStorage.setItem(key(me), JSON.stringify(read));
  } catch {
    // Without storage, unread markers last until the page is closed.
  }
  useChatRead.setState({ read });
}

/** On a new device everything so far counts as read. */
export function loadRead(me: string, previews: ChatMessage[]) {
  try {
    const stored = JSON.parse(localStorage.getItem(key(me)) ?? "null");
    if (stored && typeof stored === "object")
      return useChatRead.setState({ read: stored });
  } catch {}
  save(me, Object.fromEntries(previews.map((m) => [threadFor(m, me), m.id])));
}

export function markRead(me: string, thread: string, id: number) {
  const { read } = useChatRead.getState();
  if (read && (read[thread] ?? 0) < id) save(me, { ...read, [thread]: id });
}

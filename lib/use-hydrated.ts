"use client";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * False on the server and while the page starts up, then true. Use it for
 * anything the server can't know, like the saved theme or a loaded script.
 * A first render that differs from the server's makes React rebuild the page.
 */
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

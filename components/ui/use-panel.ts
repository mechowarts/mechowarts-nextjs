"use client";

import { createContext, useCallback, useEffect, useRef } from "react";

type Watcher = { onclose: (() => void) | null; destroy: () => void };

/** Lets a select say that something was chosen in the open sheet or dialog. */
export const PanelChanged = createContext<(() => void) | null>(null);

/**
 * Goes inside a sheet or dialog. Back on a phone then closes it instead of
 * leaving the page, where the browser can tell us (`CloseWatcher`).
 */
export function BackCloses({ onOpen }: { onOpen?: () => void }) {
  useEffect(() => {
    onOpen?.();
    const { CloseWatcher } = window as { CloseWatcher?: new () => Watcher };
    if (!CloseWatcher) return;
    let watcher: Watcher;
    const watch = () => {
      watcher = new CloseWatcher();
      watcher.onclose = () => {
        // The same way out as Escape, so an open menu closes first and a
        // panel that is busy saving can stay. Then wait for the next Back.
        document.dispatchEvent(
          new KeyboardEvent("keydown", {
            key: "Escape",
            bubbles: true,
            cancelable: true,
          }),
        );
        watch();
      };
    };
    watch();
    return () => watcher.destroy();
  }, [onOpen]);
  return null;
}

/** Once something was typed or chosen inside, a tap beside it closes nothing. */
export function usePanel<Outside extends { preventDefault: () => void }>({
  onChange,
  onPointerDownOutside,
}: {
  onChange?: React.ChangeEventHandler<HTMLDivElement>;
  onPointerDownOutside?: (event: Outside) => void;
}) {
  const changed = useRef(false);
  const onOpen = useCallback(() => {
    changed.current = false;
  }, []);
  const onChanged = useCallback(() => {
    changed.current = true;
  }, []);
  return {
    onOpen,
    onChanged,
    outside: {
      onChange: (event: React.ChangeEvent<HTMLDivElement>) => {
        onChanged();
        onChange?.(event);
      },
      onPointerDownOutside: (event: Outside) => {
        if (changed.current) event.preventDefault();
        onPointerDownOutside?.(event);
      },
    },
  };
}

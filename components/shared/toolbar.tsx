"use client";

import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { createPortal } from "react-dom";

type Slot = HTMLDivElement | null;
const ToolbarSlot = createContext<
  [Slot, Dispatch<SetStateAction<Slot>>] | null
>(null);

/** Lets a component deep in a page add its actions to the page's toolbar. */
export function ToolbarProvider({ children }: { children: ReactNode }) {
  return <ToolbarSlot value={useState<Slot>(null)}>{children}</ToolbarSlot>;
}

/** One row of tools at the top of a full width page, such as the calendar. */
export default function Toolbar({ children }: { children?: ReactNode }) {
  const slot = useContext(ToolbarSlot);
  return (
    <div className="page-toolbar border-line bg-sheet flex shrink-0 flex-wrap items-center gap-2 border-b px-4.5 py-2 lg:px-7.5">
      {children}
      <div
        ref={slot?.[1]}
        className="flex flex-wrap items-center gap-2 sm:ml-auto"
      />
    </div>
  );
}

export function ToolbarActions({ children }: { children: ReactNode }) {
  const slot = useContext(ToolbarSlot);
  if (!slot) return children;
  return slot[0] ? createPortal(children, slot[0]) : null;
}

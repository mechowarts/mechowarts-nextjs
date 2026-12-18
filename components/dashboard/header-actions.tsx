"use client";

import { createContext, useContext, type ReactNode } from "react";
import { createPortal } from "react-dom";

export const HeaderActionsTarget = createContext<
  HTMLDivElement | null | undefined
>(undefined);

export default function HeaderActions({ children }: { children: ReactNode }) {
  const target = useContext(HeaderActionsTarget);
  if (target === undefined) return children;
  return target ? createPortal(children, target) : null;
}

"use client";

import { createContext, useContext, type ReactNode } from "react";
import { createPortal } from "react-dom";

export const HeaderActionsTarget = createContext<
  HTMLDivElement | null | undefined
>(undefined);

export const PrimaryActionsTarget = createContext<
  HTMLDivElement | null | undefined
>(undefined);

export default function HeaderActions({
  children,
  primary = false,
}: {
  children: ReactNode;
  primary?: boolean;
}) {
  const target = useContext(
    primary ? PrimaryActionsTarget : HeaderActionsTarget,
  );
  if (target === undefined) return children;
  return target ? createPortal(children, target) : null;
}

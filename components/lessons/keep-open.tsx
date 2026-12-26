"use client";

import { useState, type ReactNode } from "react";

/**
 * Keeps what it showed first. Saving loads the page again, and the lesson that
 * was just gone over is not due any more, so the page would swap it.
 */
export default function KeepOpen({ children }: { children: ReactNode }) {
  const [first] = useState(children);
  return first;
}

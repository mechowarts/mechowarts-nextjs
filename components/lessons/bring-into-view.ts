"use client";

import { useEffect, useRef } from "react";

/** Scrolls to something, at once when the device asks for less motion. */
export function bringIntoView(element: Element | null) {
  element?.scrollIntoView?.({
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth",
    block: "nearest",
  });
}

/** Leaves room for the tab bar of a phone below what comes into view. */
export const ABOVE_TABS = "scroll-mb-24 lg:scroll-mb-8";

/**
 * For a place that is out of sight when it matters, because a lesson fills the
 * screen. It comes into view as soon as there is something new in it.
 */
export function useInView(news: unknown) {
  const ref = useRef<HTMLDivElement & HTMLParagraphElement & HTMLOListElement>(
    null,
  );
  useEffect(() => {
    if (news) bringIntoView(ref.current);
  }, [news]);
  return ref;
}

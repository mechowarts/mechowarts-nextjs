"use client";

import type { ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./scene.module.css";

export type Course = { code: string; title: string };

// Keep in step with the pinned layout queries in the landing CSS modules.
export const PINNED =
  "(prefers-reduced-motion: no-preference) and (min-height: 37rem)";

export const clamp = (value: number, min = 0, max = 1) =>
  Math.max(min, Math.min(max, value));

// Report 0 to 1 while a section's sticky stage is held on screen.
export function trackScroll(
  section: HTMLElement,
  onProgress: (progress: number) => void,
) {
  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia();
  media.add(PINNED, () => {
    const report = (self: ScrollTrigger) => onProgress(self.progress);
    const trigger = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      onUpdate: report,
      onRefresh: report,
    });
    return () => {
      trigger.kill();
      onProgress(0);
    };
  });
  return () => media.revert();
}

export function SceneCopy({
  id,
  year,
  title,
  status,
  hint,
  children,
}: {
  id: string;
  year: string;
  title: string;
  status?: string;
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={styles.copy}>
      <p className="font-mono text-xs font-semibold">{year}</p>
      <h2 id={id} className={styles.title}>
        {title}
      </h2>
      <p className={styles.text}>{children}</p>
      {status && (
        <p role="status" className={styles.status}>
          {status}
        </p>
      )}
      {hint && <p className={styles.hint}>{hint}</p>}
    </div>
  );
}

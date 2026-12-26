"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "@/app/home.module.css";
import { Button } from "@/components/ui/button";
import { Pause, Rotate3D } from "lucide-react";
import { PINNED, trackScroll } from "./scene";

export default function Opening({
  still,
  signIn,
  children,
}: {
  still: ReactNode;
  signIn: ReactNode;
  children: ReactNode;
}) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const motion = useRef({ progress: 0 });
  const [playing, setPlaying] = useState(false);
  const [live, setLive] = useState(false);
  const [failed, setFailed] = useState(false);
  const floating = useRef<HTMLDivElement>(null);
  const [away, setAway] = useState(false);

  useEffect(() => {
    const target = section.current!;
    return trackScroll(target, (progress) => {
      motion.current.progress = progress;
      target.style.setProperty("--p", String(progress));
      target.toggleAttribute("data-past", progress > 0.37);
    });
  }, []);

  // Offer Sign in again once the main button has scrolled out of reach. On
  // phones the story passes below it, so it steps aside for the words.
  useEffect(() => {
    const check = () => {
      const button = floating.current!.getBoundingClientRect();
      const words = [...document.querySelectorAll("main h2, main h2 ~ p")];
      const covers = words.some((text) => {
        const { top, right, bottom } = text.getBoundingClientRect();
        return right > button.left && top < button.bottom && bottom > 0;
      });
      setAway(window.scrollY > window.innerHeight * 0.6 && !covers);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);

  // Phones and reduced motion keep the still image unless 3D is requested.
  useEffect(() => {
    if (!window.matchMedia(`${PINNED} and (min-width: 900px)`).matches) return;
    const start = () => setPlaying(true);
    if ("requestIdleCallback" in window) {
      const idle = window.requestIdleCallback(start, { timeout: 2500 });
      return () => window.cancelIdleCallback(idle);
    }
    const timer = setTimeout(start, 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const target = canvas.current;
    if (!target || !playing) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    void import("./mechanism")
      .then(({ mountMechanism }) => {
        if (disposed) return;
        cleanup = mountMechanism(target, motion.current);
        if (!cleanup) throw new Error("WebGL unavailable");
        setLive(true);
      })
      .catch(() => {
        if (!disposed) setFailed(true);
      });
    return () => {
      disposed = true;
      cleanup?.();
      setLive(false);
    };
  }, [playing]);

  return (
    <section
      ref={section}
      className={styles.opening}
      data-live={live || undefined}
    >
      <div className={styles.stage}>
        <div className={styles.still}>{still}</div>
        <canvas ref={canvas} className={styles.mechanism} aria-hidden="true" />
        <div className={styles.intro}>
          {children}
          <div className={styles.control}>
            {failed ? (
              <span role="status" className="text-xs">
                3D unavailable
              </span>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPlaying(!playing)}
              >
                {playing ? (
                  <Pause data-icon="inline-start" />
                ) : (
                  <Rotate3D data-icon="inline-start" />
                )}
                {playing ? "Stop 3D" : "View in 3D"}
              </Button>
            )}
          </div>
        </div>
      </div>
      <div
        ref={floating}
        className={styles.signIn}
        data-away={away || undefined}
      >
        {signIn}
      </div>
    </section>
  );
}

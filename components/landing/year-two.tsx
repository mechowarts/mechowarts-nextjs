"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import { gsap } from "gsap";
import { cn } from "@/lib/utils";
import Campus from "./campus";
import { SceneCopy, clamp, trackScroll, type Course } from "./scene";
import Student from "./student";
import scene from "./scene.module.css";
import styles from "./year-two.module.css";

const THRESHOLD = 300;
const FOCUS_SECONDS = 25 * 60;

// What a 10-bit converter reads as the sun goes from midday (0) to night (1).
export const lightAt = (time: number) =>
  Math.round(940 * Math.pow(1 - time, 1.2) + 40);

export default function YearTwo({ sensors }: { sensors: Course }) {
  const section = useRef<HTMLElement>(null);
  const sky = useRef<HTMLDivElement>(null);
  const clock = useRef({ time: 0 });
  const touched = useRef(false);
  const drag = useRef<{ y: number; time: number } | null>(null);
  const [time, setTime] = useState(0);
  const light = lightAt(time);
  const lit = light < THRESHOLD;
  const left = Math.round(FOCUS_SECONDS * (1 - time));

  function move(next: number) {
    touched.current = true;
    gsap.killTweensOf(clock.current);
    clock.current.time = clamp(next);
    setTime(clock.current.time);
  }

  useEffect(() => {
    const now = clock.current;
    let last = 0;
    const stop = trackScroll(section.current!, (progress) => {
      // Scrolling moves the sun until the visitor takes hold of it.
      if (!touched.current) {
        now.time = clamp((progress - 0.12) / 0.6);
        setTime(now.time);
      } else if (last < 0.72 && progress >= 0.72 && !drag.current) {
        gsap.to(now, {
          time: 1,
          duration: 0.9 * (1 - now.time),
          onUpdate: () => setTime(now.time),
        });
      }
      last = progress;
    });
    return () => {
      stop();
      gsap.killTweensOf(now);
    };
  }, []);

  function grab(event: PointerEvent<HTMLLabelElement>) {
    if (event.button) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { y: event.clientY, time: clock.current.time };
  }
  function pull(event: PointerEvent) {
    if (!drag.current) return;
    const travel = sky.current!.clientHeight * 0.5;
    move(drag.current.time + (event.clientY - drag.current.y) / travel);
  }
  function drop() {
    drag.current = null;
  }

  return (
    <section
      ref={section}
      className={cn(scene.scene, styles.dusk)}
      style={{ "--t": time } as CSSProperties}
      data-day={time < 0.5 || undefined}
      data-lit={lit || undefined}
      aria-labelledby="year-two"
    >
      <div className={scene.stage} ref={sky}>
        <div className={styles.sunset} />
        <div className={styles.night} />
        <label
          className={styles.sun}
          onPointerDown={grab}
          onPointerMove={pull}
          onPointerUp={drop}
          onPointerCancel={drop}
        >
          <span className="sr-only">Time of day, from midday to night</span>
          <input
            type="range"
            className="sr-only"
            min="0"
            max="100"
            step="5"
            value={Math.round(time * 100)}
            aria-valuetext={`Light level ${light}, lamp ${lit ? "on" : "off"}`}
            onChange={(event) => move(Number(event.target.value) / 100)}
          />
        </label>
        <Campus className={styles.campus} windows={styles.windows} />

        <SceneCopy
          id="year-two"
          year="Year two"
          title="From blinking to sensing."
          status={
            lit
              ? "Below 300, the lamp comes on by itself."
              : "Drag the sun down until the lamp comes on."
          }
        >
          In {sensors.code}, {sensors.title}, Arif learns how an optical sensor
          turns light into a number. He builds a lamp that knows when it’s dusk.
        </SceneCopy>

        <div className={styles.lamp}>
          <div className={styles.beam} />
          <svg viewBox="0 0 140 420" aria-hidden="true">
            <g stroke="#122e3b" strokeWidth="4" strokeLinejoin="round">
              <path d="M88 416V60Q88 22 50 22" fill="none" strokeWidth="16" />
              <path
                d="M88 416V60Q88 22 50 22"
                fill="none"
                stroke="#5d7f86"
                strokeWidth="9"
              />
              <path d="M18 46Q18 18 46 18T74 46Z" fill="#26505a" />
              <ellipse
                cx="46"
                cy="48"
                rx="21"
                ry="11"
                fill={lit ? "#fff0a6" : "#dfe9e6"}
              />
              <rect x="66" y="404" width="44" height="14" fill="#26505a" />
              <rect
                x="68"
                y="170"
                width="40"
                height="54"
                rx="6"
                fill="#008997"
              />
              <circle cx="88" cy="190" r="10" fill="#f4e2b8" />
              <path
                d="M81 187h14M81 193h14"
                stroke="#a94b3c"
                strokeWidth="2.5"
              />
              <path d="M80 212h16" stroke="#e7c582" />
            </g>
          </svg>
        </div>
        <svg
          className={styles.arif}
          viewBox="-110 -120 220 410"
          aria-hidden="true"
        >
          <Student />
        </svg>

        <div className={styles.devices}>
          <div className={scene.device}>
            <p className="text-xs font-semibold">Light sensor · A0</p>
            <p className={styles.reading}>{light}</p>
            <div className={styles.meter}>
              <span style={{ width: `${(light / 1023) * 100}%` }} />
              <i style={{ left: `${(THRESHOLD / 1023) * 100}%` }} />
            </div>
            <code className={styles.code}>
              if (light &lt; {THRESHOLD}) lampOn();
            </code>
          </div>
          <div className={cn(scene.device, styles.timer)}>
            <p className="text-xs font-semibold">Focus · {sensors.code}</p>
            <p className={styles.ring}>
              <span>
                {String(Math.floor(left / 60)).padStart(2, "0")}:
                {String(left % 60).padStart(2, "0")}
              </span>
            </p>
            <p className={scene.sample}>Sample data</p>
          </div>
        </div>
      </div>
    </section>
  );
}

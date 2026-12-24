"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import { gsap } from "gsap";
import { CalendarCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import Arm, { Block, TABLE, VIEW, withinReach } from "./arm";
import Campus from "./campus";
import { SceneCopy, clamp, trackScroll, type Course } from "./scene";
import Student, { Cap } from "./student";
import scene from "./scene.module.css";
import styles from "./year-four.module.css";

const CREW = [1, 0, 2];
const CRATE = { x: 600, size: 84 };
const HALF = 28;

export type Demo = {
  x: number;
  y: number;
  blockX: number;
  blockY: number;
  fall: number;
  // Seconds the block has been still, and how blurred it looks to the camera.
  still: number;
  blur: number;
  held: boolean;
  dragged: boolean;
  started: boolean;
};
export const OPENING: Demo = {
  x: 420,
  y: 190,
  blockX: 480,
  blockY: TABLE - HALF,
  fall: 0,
  still: 0,
  blur: 0,
  held: false,
  dragged: false,
  started: false,
};

// The block can sit on the table or on top of the crate.
export function restAt(x: number) {
  const onCrate = Math.abs(x - CRATE.x) < CRATE.size / 2 + HALF - 6;
  return TABLE - HALF - (onCrate ? CRATE.size : 0);
}

// One frame of the arm watching the block, then going after it.
export function step(demo: Demo, seconds: number): Demo {
  const next = { ...demo };
  const chase = (x: number, y: number, rate: number) => {
    const ease = 1 - Math.exp(-seconds * rate);
    const tip = withinReach(
      demo.x + (x - demo.x) * ease,
      demo.y + (y - demo.y) * ease,
    );
    next.x = tip.x;
    next.y = tip.y;
  };
  next.blur = demo.blur * Math.exp(-seconds * 5);
  if (demo.held) {
    chase(500, 190, 4);
    next.blockX = next.x;
    next.blockY = next.y;
    return next;
  }
  const floor = restAt(demo.blockX);
  if (!demo.dragged && demo.blockY < floor) {
    next.fall = demo.fall + 2600 * seconds;
    next.blockY = Math.min(floor, demo.blockY + next.fall * seconds);
  } else {
    next.fall = 0;
  }
  const settled = !demo.dragged && next.blockY === floor;
  next.still = settled && demo.started ? demo.still + seconds : 0;
  if (next.still > 0.7) {
    chase(demo.blockX, demo.blockY, 7);
    next.held =
      Math.abs(next.x - demo.blockX) < 5 && Math.abs(next.y - demo.blockY) < 6;
  } else {
    chase(demo.blockX, demo.blockY - 130, 9);
  }
  return next;
}

function Seen({
  x,
  y,
  width,
  height,
  label,
  target,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  target?: boolean;
}) {
  const left = x - width / 2;
  const top = y - height / 2;
  const color = target ? "#ffd66e" : "#7de3d4";
  return (
    <g className={styles.seen}>
      <path
        d={`M${left} ${top + 16}V${top}h16M${left + width - 16} ${top}h16v16M${left + width} ${top + height - 16}v16h-16M${left + 16} ${top + height}h-16v-16`}
        fill="none"
        stroke={color}
        strokeWidth={target ? 5 : 3}
      />
      <text
        x={x}
        y={top - (target ? 20 : 9)}
        textAnchor="middle"
        fontFamily="monospace"
        fontSize="19"
        fontWeight="bold"
        fill={color}
      >
        {label}
      </text>
    </g>
  );
}

export default function YearFour({
  vision,
  project,
  credits,
}: {
  vision: Course;
  project: Course;
  credits: number;
}) {
  const section = useRef<HTMLElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const crew = useRef<HTMLDivElement>(null);
  const live = useRef(OPENING);
  const drag = useRef<{ px: number; py: number; x: number; y: number } | null>(
    null,
  );
  const [demo, setDemo] = useState(OPENING);
  const [throws, setThrows] = useState(0);
  const done = throws > 0;

  useEffect(() => {
    let lifted = 0;
    function tick(_: number, elapsed: number) {
      const seconds = Math.min(elapsed, 50) / 1000;
      const before = live.current;
      live.current = step(before, seconds);
      // Let the lift land before the curtain goes up.
      lifted = live.current.held ? lifted + seconds : 0;
      if (lifted > 0.8) setThrows((count) => count || 1);
      if (
        (["x", "y", "blockX", "blockY", "blur"] as const).some(
          (key) => Math.abs(live.current[key] - before[key]) > 0.005,
        ) ||
        live.current.held !== before.held
      )
        setDemo(live.current);
    }
    const watcher = new IntersectionObserver(([entry]) => {
      gsap.ticker.remove(tick);
      if (entry.isIntersecting) gsap.ticker.add(tick);
    });
    watcher.observe(board.current!);
    const stop = trackScroll(section.current!, (progress) => {
      if (progress >= 0.32) live.current = { ...live.current, started: true };
      if (progress >= 0.8) setThrows((count) => count || 1);
    });
    return () => {
      stop();
      watcher.disconnect();
      gsap.ticker.remove(tick);
    };
  }, []);

  useEffect(() => {
    if (!throws) return;
    const caps = crew.current!.querySelectorAll("[data-cap]");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(caps, { y: -110, rotation: (i) => [-18, 12, 24][i] });
      return;
    }
    // Keep the caps below the copy on phones and inside the frame on desktops.
    const height = window.innerWidth < 900 ? 100 : 230;
    const flight = gsap.timeline({ delay: throws === 1 ? 0.9 : 0 });
    caps.forEach((cap, i) => {
      flight
        .fromTo(
          cap,
          { y: 0, rotation: 0 },
          {
            y: -height - i * 28,
            rotation: [-200, 160, 220][i],
            duration: 0.85,
            ease: "power2.out",
          },
          i * 0.08,
        )
        .to(
          cap,
          {
            y: 0,
            rotation: [-360, 360, 360][i],
            duration: 0.95,
            ease: "power2.in",
          },
          i * 0.08 + 0.85,
        );
    });
    return () => {
      flight.kill();
    };
  }, [throws]);

  function carry(x: number, y: number, dragged: boolean) {
    const before = live.current;
    const blockX = clamp(x, 350, 680);
    const blockY = clamp(y, 150, restAt(blockX));
    live.current = {
      ...before,
      blockX,
      blockY,
      dragged,
      started: true,
      held: false,
      still: 0,
      fall: 0,
      blur: clamp(
        before.blur +
          Math.hypot(blockX - before.blockX, blockY - before.blockY) / 260,
      ),
    };
    setDemo(live.current);
  }
  function grab(event: PointerEvent<HTMLDivElement>) {
    if (event.button) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const { blockX, blockY } = live.current;
    drag.current = {
      px: event.clientX,
      py: event.clientY,
      x: blockX,
      y: blockY,
    };
    carry(blockX, blockY, true);
  }
  function pull(event: PointerEvent) {
    if (!drag.current) return;
    const scale = VIEW.width / board.current!.clientWidth;
    carry(
      drag.current.x + (event.clientX - drag.current.px) * scale,
      drag.current.y + (event.clientY - drag.current.py) * scale,
      true,
    );
  }
  function drop() {
    if (!drag.current) return;
    drag.current = null;
    live.current = { ...live.current, dragged: false };
  }

  const { x, y, blockX, blockY, held, dragged, started } = demo;
  const sure = (0.99 - demo.blur * 0.4).toFixed(2);

  return (
    <section
      ref={section}
      className={cn(scene.scene, styles.finale)}
      data-day={done || undefined}
      aria-labelledby="year-four"
    >
      <div className={scene.stage}>
        <div className={styles.sun} />
        <Campus className={styles.campus} />
        <div className={styles.curtain} />
        <div className={styles.spot} />
        <div className={styles.boards} />

        <div className={styles.crew} ref={crew}>
          {CREW.map((friend) => (
            <svg key={friend} viewBox="-110 -120 220 410" aria-hidden="true">
              <Student friend={friend} graduate={done} cheer={done} />
              {done && (
                <g data-cap="">
                  <Cap />
                </g>
              )}
            </svg>
          ))}
        </div>

        <SceneCopy
          id="year-four"
          year="Year four"
          title={done ? "Caps in the air." : "Now it sees for itself."}
          status={
            done
              ? `First try. ${credits} credits later, the three friends graduate.`
              : dragged
                ? "It’s watching you. Let go anywhere."
                : held
                  ? "Got it."
                  : started
                    ? "Found it."
                    : "Hide the block anywhere. The arm will go after it."
          }
        >
          It’s the final presentation for {project.code}, {project.title}. Last
          year you drove the arm. With the machine vision from {vision.code}, it
          drives itself.
        </SceneCopy>
        {done && (
          <div className={styles.action}>
            <Button onClick={() => setThrows(throws + 1)}>
              Throw them again
            </Button>
          </div>
        )}

        <div className={styles.arm} ref={board}>
          <svg
            viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
            aria-hidden="true"
            className="overflow-visible"
          >
            <g stroke="#122e3b" strokeWidth="4" strokeLinejoin="round">
              <path d="M196 446V600M694 446V600" strokeWidth="18" />
              <rect
                x="150"
                y={TABLE}
                width="590"
                height="24"
                rx="5"
                fill="#a8703f"
              />
              <g transform="translate(386 0)">
                <path
                  d="M20 384h12a13 13 0 0 1 0 28H20"
                  fill="none"
                  strokeWidth="9"
                />
                <path
                  d="M-24 374H24V420Q24 430 14 430H-14Q-24 430-24 420Z"
                  fill="#42739d"
                />
              </g>
              <g
                transform={`translate(${CRATE.x - CRATE.size / 2} ${TABLE - CRATE.size})`}
              >
                <rect width={CRATE.size} height={CRATE.size} fill="#d6a56c" />
                <path d="M0 28H84M0 56H84M12 0V84M72 0V84" strokeWidth="3" />
              </g>
            </g>
            {!held && !done && (
              <path
                d={`M${x} ${y - 66}L${blockX - 34} ${blockY + 30}H${blockX + 34}Z`}
                fill="#7de3d4"
                opacity=".2"
              />
            )}
            <Block x={blockX} y={blockY} />
            <Arm x={x} y={y} closed={held} camera />
            {!done && (
              <>
                <Seen x={386} y={402} width={74} height={70} label="mug" />
                <Seen
                  x={CRATE.x}
                  y={TABLE - CRATE.size / 2}
                  width={102}
                  height={98}
                  label="crate"
                />
                <Seen
                  x={blockX}
                  y={blockY}
                  width={84}
                  height={84}
                  label={`block ${sure}`}
                  target
                />
              </>
            )}
          </svg>
          <div
            className={styles.handle}
            data-idle={!started || undefined}
            style={{
              left: `${(blockX / VIEW.width) * 100}%`,
              top: `${(blockY / VIEW.height) * 100}%`,
            }}
            onPointerDown={grab}
            onPointerMove={pull}
            onPointerUp={drop}
            onPointerCancel={drop}
          >
            <input
              type="range"
              className="sr-only"
              aria-label="Block position on the table"
              min="350"
              max="680"
              step="15"
              value={Math.round(blockX)}
              onChange={(event) => {
                const to = Number(event.target.value);
                carry(to, restAt(to), false);
              }}
            />
          </div>
        </div>

        <div className={cn(scene.device, styles.card)}>
          <p className="flex items-center gap-2 text-sm font-semibold">
            <CalendarCheck className="text-primary size-4" aria-hidden />
            {done ? "Presentation done" : "Today, 10:00 AM"}
          </p>
          <p className="mt-1 text-sm">{project.code} · Final presentation</p>
          <p className={scene.sample}>Sample data</p>
        </div>

        <svg
          className={styles.crowd}
          viewBox="0 0 1440 150"
          preserveAspectRatio="xMidYMax slice"
          aria-hidden="true"
        >
          {Array.from({ length: 16 }, (_, i) => {
            const cx = 45 + i * 90;
            const cy = 78 + ((i * 37) % 26);
            return (
              <g key={i} fill="#0b181b">
                <circle cx={cx} cy={cy} r="31" />
                <path
                  d={`M${cx - 54} 150Q${cx - 50} ${cy + 34} ${cx} ${cy + 30}T${cx + 54} 150Z`}
                />
              </g>
            );
          })}
        </svg>
        {done && (
          <div key={throws} className={styles.sky} aria-hidden="true">
            {Array.from({ length: 18 }, (_, i) => (
              <svg
                key={i}
                viewBox="-100 -118 200 118"
                className={styles.flyer}
                style={
                  {
                    left: `${(i * 37 + 4) % 98}%`,
                    "--size": `${3.5 + ((i * 5) % 7)}rem`,
                    "--peak": `${-48 - ((i * 23) % 45)}svh`,
                    "--spin": `${(i % 2 ? 1 : -1) * (260 + ((i * 53) % 200))}deg`,
                    animationDelay: `${(throws === 1 ? 0.9 : 0) + (i % 6) * 0.09}s`,
                  } as CSSProperties
                }
              >
                <Cap />
              </svg>
            ))}
            {Array.from({ length: 42 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: `${(i * 41) % 100}%`,
                  animationDelay: `${(throws === 1 ? 0.9 : 0) + (i % 9) * 0.09}s`,
                  rotate: `${i * 47}deg`,
                }}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

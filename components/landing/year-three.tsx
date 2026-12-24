"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { gsap } from "gsap";
import { cn } from "@/lib/utils";
import Arm, { Block, TABLE, VIEW, withinReach } from "./arm";
import { SceneCopy, clamp, trackScroll, type Course } from "./scene";
import Student from "./student";
import scene from "./scene.module.css";
import styles from "./year-three.module.css";

const REST = TABLE - 28;
const START = 450;
const PAD = 650;
type Pose = {
  x: number;
  y: number;
  blockX: number;
  blockY: number;
  holding: boolean;
  done: boolean;
};
const HOME: Pose = {
  x: 370,
  y: 210,
  blockX: START,
  blockY: REST,
  holding: false,
  done: false,
};

// The claw closes over the block and opens again once it reaches the pad.
export function reach(pose: Pose, toX: number, toY: number): Pose {
  const { x, y } = withinReach(toX, toY);
  const next = { ...pose, x, y };
  if (!pose.done && !pose.holding)
    next.holding = Math.abs(x - pose.blockX) < 26 && y > 376;
  if (next.holding) {
    next.blockX = x;
    next.blockY = Math.min(y, REST);
    if (Math.abs(x - PAD) < 32 && y > 384)
      return { ...next, blockX: PAD, blockY: REST, holding: false, done: true };
  }
  return next;
}

const PATH = [
  [0, 370, 210],
  [0.22, START, 230],
  [0.38, START, REST],
  [0.56, 480, 200],
  [0.74, PAD, 210],
  [0.9, PAD, REST],
  [1, 600, 230],
];
// The same routine as a function of scroll, so it also runs backwards.
export function poseAt(t: number): Pose {
  const i = Math.max(
    1,
    PATH.findIndex(([end]) => end >= t),
  );
  const [from, fromX, fromY] = PATH[i - 1];
  const [to, toX, toY] = PATH[i];
  const part = clamp((t - from) / (to - from));
  const point = withinReach(
    fromX + (toX - fromX) * part,
    fromY + (toY - fromY) * part,
  );
  const done = t >= 0.9;
  const holding = t >= 0.38 && !done;
  return {
    ...point,
    holding,
    done,
    blockX: done ? PAD : holding ? point.x : START,
    blockY: holding ? Math.min(point.y, REST) : REST,
  };
}

export default function YearThree({ micro }: { micro: Course }) {
  const section = useRef<HTMLElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const current = useRef(HOME);
  const routine = useRef<gsap.core.Timeline | null>(null);
  const touched = useRef(false);
  const drag = useRef<{ px: number; py: number; x: number; y: number } | null>(
    null,
  );
  const [pose, setPose] = useState(HOME);

  function show(next: Pose) {
    current.current = next;
    setPose(next);
  }
  function steer(x: number, y: number) {
    touched.current = true;
    routine.current?.kill();
    show(reach(current.current, x, y));
  }

  useEffect(() => {
    let last = 0;
    const stop = trackScroll(section.current!, (progress) => {
      if (!touched.current) {
        current.current = poseAt(clamp((progress - 0.12) / 0.66));
        setPose(current.current);
      } else if (
        last < 0.74 &&
        progress >= 0.74 &&
        !drag.current &&
        !current.current.done
      ) {
        // Finish the job from wherever the visitor left the claw.
        const { x, y, holding } = current.current;
        const tip = { x, y };
        const timeline = gsap.timeline({
          defaults: { duration: 0.35, ease: "power1.inOut" },
          onUpdate: () => {
            current.current = reach(current.current, tip.x, tip.y);
            setPose(current.current);
          },
        });
        for (const [, toX, toY] of PATH.slice(holding ? 3 : 1))
          timeline.to(tip, { x: toX, y: toY });
        routine.current = timeline;
      }
      last = progress;
    });
    return () => {
      stop();
      routine.current?.kill();
    };
  }, []);

  function grab(event: PointerEvent<HTMLDivElement>) {
    if (event.button) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const { x, y } = current.current;
    drag.current = { px: event.clientX, py: event.clientY, x, y };
  }
  function pull(event: PointerEvent) {
    if (!drag.current) return;
    const scale = VIEW.width / board.current!.clientWidth;
    steer(
      drag.current.x + (event.clientX - drag.current.px) * scale,
      drag.current.y + (event.clientY - drag.current.py) * scale,
    );
  }
  function drop() {
    drag.current = null;
  }

  const { x, y, holding, done } = pose;
  const messages = [
    ["Arif", "Code’s uploaded."],
    ["Samir", "Motors are ready. Your turn!"],
    ...(holding || done ? [["Niloy", "The gripper’s holding!"]] : []),
    ...(done ? [["Samir", "Same time tomorrow?"]] : []),
  ];

  return (
    <section
      ref={section}
      className={cn(scene.scene, styles.lab)}
      aria-labelledby="year-three"
    >
      <div className={scene.stage}>
        <div className={styles.light} />
        <svg className={styles.board} viewBox="0 0 420 230" aria-hidden="true">
          <rect
            x="4"
            y="4"
            width="412"
            height="222"
            rx="8"
            fill="#f4f8f4"
            stroke="#8fa5a8"
            strokeWidth="8"
          />
          <g fill="none" stroke="#0f766e" strokeWidth="5" strokeLinecap="round">
            <path d="M52 184L118 84L214 132" />
            <path d="M52 184H140" strokeDasharray="4 10" />
            <path d="M84 184A34 34 0 0 0 72 155" stroke="#c4632f" />
            <circle cx="52" cy="184" r="8" fill="#f4f8f4" />
            <circle cx="118" cy="84" r="8" fill="#f4f8f4" />
          </g>
          <g
            fill="#174551"
            fontFamily="monospace"
            fontSize="21"
            fontWeight="bold"
          >
            <text x="96" y="168">
              θ₁
            </text>
            <text x="132" y="80">
              θ₂
            </text>
            <text x="248" y="74">
              PWM D9
            </text>
            <text x="248" y="112">
              PWM D10
            </text>
            <text x="248" y="150">
              grip D11
            </text>
          </g>
        </svg>
        {[0, 1, 2].map((friend) => (
          <svg
            key={friend}
            className={styles.friend}
            style={{ right: `${19 - friend * 8.5}%` }}
            viewBox="-110 -120 220 410"
            aria-hidden="true"
          >
            <Student friend={friend} cheer={done && friend > 0} />
          </svg>
        ))}
        <div className={styles.table} />

        <SceneCopy
          id="year-three"
          year="Year three"
          title="A few more hands."
          status={
            done
              ? "It works. The next one should find the block by itself."
              : holding
                ? "Got it. Now set it on the green pad."
                : "Drag the claw down to the block."
          }
        >
          Arduino is finally on the syllabus, in {micro.code}. Niloy designs a
          gripper, Samir tunes the motors and Arif writes the code.
        </SceneCopy>

        <div className={styles.arm} ref={board}>
          <svg
            viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
            aria-hidden="true"
            className="overflow-visible"
          >
            <ellipse
              cx="450"
              cy={TABLE + 6}
              rx="290"
              ry="12"
              fill="#0b181b"
              opacity=".22"
            />
            <rect
              x={PAD - 52}
              y={TABLE - 5}
              width="104"
              height="12"
              rx="5"
              fill={done ? "#7df0b2" : "#35b984"}
              stroke="#122e3b"
              strokeWidth="3"
            />
            <Block x={pose.blockX} y={pose.blockY} />
            <Arm x={x} y={y} closed={holding} />
          </svg>
          <div
            role="group"
            aria-label="Robot arm"
            className={styles.handle}
            data-idle={(!holding && !done) || undefined}
            style={{
              left: `${(x / VIEW.width) * 100}%`,
              top: `${((y - 20) / VIEW.height) * 100}%`,
            }}
            onPointerDown={grab}
            onPointerMove={pull}
            onPointerUp={drop}
            onPointerCancel={drop}
          >
            <input
              type="range"
              className="sr-only"
              aria-label="Reach"
              min="340"
              max="690"
              step="10"
              value={Math.round(x)}
              onChange={(event) => steer(Number(event.target.value), y)}
            />
            <input
              type="range"
              className="sr-only"
              aria-label="Height above the table"
              min="0"
              max="294"
              step="14"
              value={Math.round(404 - y)}
              onChange={(event) => steer(x, 404 - Number(event.target.value))}
            />
          </div>
        </div>

        <div className={cn(scene.device, styles.chat)}>
          <p className="text-xs font-semibold">
            Robotics crew{" "}
            <span className="text-muted-foreground font-normal">
              · Sample data
            </span>
          </p>
          <ul>
            {messages.map(([name, text]) => (
              <li key={text} data-mine={name === "Arif" || undefined}>
                <b>{name}</b> {text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

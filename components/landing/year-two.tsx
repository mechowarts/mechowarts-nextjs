"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { gsap } from "gsap";
import { cn } from "@/lib/utils";
import { SceneCopy, clamp, trackScroll, type Course } from "./scene";
import scene from "./scene.module.css";
import styles from "./year-two.module.css";

type Point = { x: number; y: number };
type Robot = Point & { heading: number };

// Percentages of the stage, for desktops and then for phones.
const PARTS = [
  { name: "gear", x: 80, y: 20, px: 82, py: 45 },
  { name: "motor", x: 54, y: 40, px: 17, py: 57 },
  { name: "LED", x: 88, y: 80, px: 84, py: 70 },
];
const EYE = { ahead: 26, side: 20 };

function eye(robot: Robot, side: number): Point {
  const cos = Math.cos(robot.heading);
  const sin = Math.sin(robot.heading);
  return {
    x: robot.x + cos * EYE.ahead - sin * EYE.side * side,
    y: robot.y + sin * EYE.ahead + cos * EYE.side * side,
  };
}

// Each optical sensor reads 0 to 1023, and reads higher closer to the light.
export function sense(robot: Robot, light: Point) {
  const [left, right] = [-1, 1].map((side) => {
    const { x, y } = eye(robot, side);
    const distance = Math.hypot(light.x - x, light.y - y);
    return Math.round(1023 / (1 + (distance / 170) ** 2));
  });
  return { left, right };
}

// Turn towards the brighter side and slow down once the light is close.
export function drive(
  robot: Robot,
  light: Point,
  seconds: number,
  speed: number,
): Robot {
  const dx = light.x - robot.x;
  const dy = light.y - robot.y;
  const distance = Math.hypot(dx, dy);
  if (distance < 14) return robot;
  const error = Math.atan2(dy, dx) - robot.heading;
  const turn = Math.atan2(Math.sin(error), Math.cos(error));
  const heading = robot.heading + clamp(turn, -7 * seconds, 7 * seconds);
  const pace =
    speed * clamp(distance / 120, 0.25) * Math.max(0.12, Math.cos(turn));
  const step = Math.min(distance, pace * seconds);
  return {
    x: robot.x + Math.cos(heading) * step,
    y: robot.y + Math.sin(heading) * step,
    heading,
  };
}

function Floor() {
  return (
    <svg
      className={styles.floor}
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <rect width="1440" height="900" fill="#a04a38" />
      <path
        d="M0 180H1440M0 420H1440M0 660H1440M240 0V900M480 0V900M720 0V900M960 0V900M1200 0V900"
        stroke="#8a3c2d"
        strokeWidth="3"
      />
      <g stroke="#122e3b" strokeWidth="4" strokeLinejoin="round">
        <g transform="rotate(-7 760 610)">
          <rect x="560" y="470" width="400" height="280" fill="#17796f" />
          <rect
            x="584"
            y="494"
            width="352"
            height="232"
            fill="none"
            stroke="#f2c469"
            strokeWidth="8"
          />
          <path
            d="M760 530L850 610L760 690L670 610Z"
            fill="#f2c469"
            stroke="none"
          />
          <path d="M760 566L810 610L760 654L710 610Z" fill="#17796f" />
          <path
            d="M560 484h-16m16 28h-16m16 28h-16m16 28h-16m16 28h-16m16 28h-16m16 28h-16m16 28h-16m16 28h-16M960 484h16m-16 28h16m-16 28h16m-16 28h16m-16 28h16m-16 28h16m-16 28h16m-16 28h16m-16 28h16"
            stroke="#f2c469"
          />
        </g>
        <g>
          <rect x="860" y="-40" width="420" height="124" fill="#bd8652" />
          <path d="M860 40H1280" stroke="#a06c3d" strokeWidth="3" />
          <rect x="930" y="-10" width="150" height="74" rx="6" fill="#dfe9e6" />
          <path
            d="M944 8h122M944 24h122M944 40h122"
            stroke="#8fa5a8"
            strokeDasharray="10 5"
            strokeWidth="9"
          />
          <circle cx="1140" cy="34" r="22" fill="#f4f1e6" />
          <circle cx="1140" cy="34" r="14" fill="#7a4a2a" />
        </g>
        <g>
          <circle cx="1070" cy="180" r="62" fill="#d6a56c" />
          <circle cx="1070" cy="180" r="44" fill="none" stroke="#a8703f" />
        </g>
        <path
          d="M1280 60C1420 120 1250 260 1360 360S1240 520 1330 610S1290 780 1440 800"
          fill="none"
          strokeWidth="12"
        />
        <g transform="translate(1090 700) rotate(18)">
          <rect width="126" height="168" rx="5" fill="#e07a45" />
          <rect x="12" y="-8" width="126" height="168" rx="5" fill="#42739d" />
          <path d="M34 26h80M34 44h54" stroke="#eef8f6" strokeWidth="7" />
        </g>
        <g fill="#26505a" transform="translate(620 800) rotate(-14)">
          <path d="M0 0Q-10-70 24-72T48 0Q44 44 24 44T0 0Z" />
          <path d="M66 4Q56-66 90-68T114 4Q110 48 90 48T66 4Z" />
          <path
            d="M6-18L24-46L42-18M72-14L90-42L108-14"
            fill="none"
            stroke="#f2a345"
            strokeWidth="9"
          />
        </g>
        <g
          className="max-[899px]:hidden"
          transform="translate(720 96) rotate(9)"
        >
          <rect width="118" height="84" fill="#fff5d6" />
          <path
            d="M14 54h18V28h22v26h20V28h22v26h10"
            fill="none"
            stroke="#0f766e"
            strokeWidth="5"
          />
        </g>
      </g>
    </svg>
  );
}

function Part({ name }: { name: string }) {
  return (
    <svg viewBox="-40 -40 80 80" aria-hidden="true">
      <g stroke="#122e3b" strokeWidth="4" strokeLinejoin="round">
        {name === "gear" && (
          <>
            <circle
              r="26"
              fill="#0fbea6"
              stroke="#0fbea6"
              strokeWidth="13"
              strokeDasharray="11.7 8.7"
            />
            <circle r="24" fill="#0fbea6" />
            <circle r="9" fill="#eef8f6" />
          </>
        )}
        {name === "motor" && (
          <>
            <rect x="14" y="-4" width="24" height="8" fill="#eef8f6" />
            <rect
              x="-28"
              y="-19"
              width="44"
              height="38"
              rx="7"
              fill="#c4d3d8"
            />
            <rect x="-34" y="-12" width="12" height="24" fill="#f1b556" />
            <path d="M-8-19V19M4-19V19" />
          </>
        )}
        {name === "LED" && (
          <>
            <path d="M-34-7H-6M-30 7H-6" stroke="#dbe6e6" strokeWidth="5" />
            <path d="M-8-17H12A17 17 0 0 1 12 17H-8Z" fill="#ff6f59" />
            <rect x="-14" y="-20" width="9" height="40" rx="3" fill="#d9513f" />
          </>
        )}
      </g>
    </svg>
  );
}

export default function YearTwo({
  sensors,
  motors,
}: {
  sensors: Course;
  motors: Course;
}) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const machine = useRef<HTMLDivElement>(null);
  const readout = useRef<HTMLDListElement>(null);
  // Positions are fractions of the stage, so a resize keeps them in place.
  const world = useRef({
    robot: { x: 0.44, y: 0.62, heading: -0.4 },
    torch: { x: 0.52, y: 0.56 },
    aim: { x: 0.52, y: 0.56 },
    found: 0,
    finishing: false,
    pointedAt: -Infinity,
  });
  const dragging = useRef(false);
  const [found, setFound] = useState<string[]>([]);
  const done = found.length === PARTS.length;

  function aim(x: number, y: number, when: number) {
    world.current.pointedAt = when;
    world.current.aim = { x: clamp(x), y: clamp(y) };
  }

  useEffect(() => {
    const box = stage.current!;
    const now = world.current;
    const collected = new Set<string>();
    const phone = () => box.clientWidth < 900;
    const spot = (part: (typeof PARTS)[number]) =>
      phone()
        ? { x: part.px / 100, y: part.py / 100 }
        : { x: part.x / 100, y: part.y / 100 };

    function tick(_: number, elapsed: number) {
      const seconds = Math.min(elapsed, 50) / 1000;
      const { clientWidth: width, clientHeight: height } = box;
      const next = PARTS.find((part) => !collected.has(part.name));
      if (now.finishing && next) now.aim = spot(next);
      const ease = 1 - Math.exp(-seconds * 14);
      now.torch.x += (now.aim.x - now.torch.x) * ease;
      now.torch.y += (now.aim.y - now.torch.y) * ease;

      const light = { x: now.torch.x * width, y: now.torch.y * height };
      const pace = Math.max(260, width * 0.36) * (now.finishing ? 2 : 1);
      const robot = drive(
        {
          x: now.robot.x * width,
          y: now.robot.y * height,
          heading: now.robot.heading,
        },
        light,
        seconds,
        pace,
      );
      now.robot = {
        x: robot.x / width,
        y: robot.y / height,
        heading: robot.heading,
      };
      for (const part of PARTS) {
        const at = spot(part);
        if (
          !collected.has(part.name) &&
          Math.hypot(at.x * width - robot.x, at.y * height - robot.y) < 46
        ) {
          collected.add(part.name);
          setFound([...collected]);
        }
      }

      box.style.setProperty("--x", `${light.x}px`);
      box.style.setProperty("--y", `${light.y}px`);
      machine.current!.style.transform = `translate(${robot.x}px, ${robot.y}px) rotate(${robot.heading}rad)`;
      const { left, right } = sense(robot, light);
      [left, right].forEach((value, i) => {
        const row = readout.current!.children[i] as HTMLElement;
        row.style.setProperty("--level", String(value / 1023));
        row.lastElementChild!.textContent = String(value);
      });
    }

    const watcher = new IntersectionObserver(([entry]) => {
      gsap.ticker.remove(tick);
      if (entry.isIntersecting) gsap.ticker.add(tick);
    });
    watcher.observe(box);
    const stop = trackScroll(section.current!, (progress) => {
      // Scrolling carries the torch unless the visitor is pointing it.
      const leg = Math.floor(((progress - 0.12) / 0.6) * PARTS.length);
      if (leg >= 0 && performance.now() - now.pointedAt > 1500)
        now.aim = spot(PARTS[Math.min(leg, PARTS.length - 1)]);
      if (progress >= 0.76) now.finishing = true;
    });
    return () => {
      stop();
      watcher.disconnect();
      gsap.ticker.remove(tick);
    };
  }, []);

  function point(event: PointerEvent | MouseEvent) {
    const box = stage.current!.getBoundingClientRect();
    aim(
      (event.clientX - box.left) / box.width,
      (event.clientY - box.top) / box.height,
      event.timeStamp,
    );
  }
  function nudge(axis: "x" | "y", value: string, when: number) {
    const { x, y } = world.current.aim;
    const next = Number(value) / 100;
    if (axis === "x") aim(next, y, when);
    else aim(x, next, when);
  }

  return (
    <section
      ref={section}
      className={cn(scene.scene, styles.outage)}
      data-lit={done || undefined}
      aria-labelledby="year-two"
    >
      {/* The torch also works through the sliders inside its handle. */}
      <div
        ref={stage}
        className={cn(scene.stage, styles.stage)}
        onPointerMove={(event) => {
          if (event.pointerType === "mouse" || dragging.current) point(event);
        }}
        onClick={point}
      >
        <Floor />
        {PARTS.map(({ name, x, y, px, py }) => (
          <div
            key={name}
            className={styles.part}
            data-found={found.includes(name) || undefined}
            style={
              {
                "--left": `${x}%`,
                "--top": `${y}%`,
                "--phone-left": `${px}%`,
                "--phone-top": `${py}%`,
              } as CSSProperties
            }
          >
            <Part name={name} />
          </div>
        ))}
        <div className={styles.robot} ref={machine}>
          <svg viewBox="-60 -60 120 120" aria-hidden="true">
            <g stroke="#122e3b" strokeWidth="4" strokeLinejoin="round">
              <rect
                x="-36"
                y="-52"
                width="52"
                height="20"
                rx="7"
                fill="#22363c"
              />
              <rect
                x="-36"
                y="32"
                width="52"
                height="20"
                rx="7"
                fill="#22363c"
              />
              <path
                d="M-44-26Q-44-38-30-38H18Q46-34 46 0T18 38H-30Q-44 38-44 26Z"
                fill="#12a594"
              />
              <rect
                x="-32"
                y="-18"
                width="36"
                height="36"
                rx="4"
                fill="#f4f1e6"
              />
              <path
                d="M-26-8H-2M-26 0H-2M-26 8H-2"
                stroke="#9fb0ae"
                strokeDasharray="3 5"
              />
              <path
                d="M4-10Q14-12 24-18M4 10Q14 12 24 18"
                fill="none"
                stroke="#f2a345"
                strokeWidth="5"
              />
              <circle cx="28" cy="-20" r="11" fill="#fff0a6" />
              <circle cx="28" cy="20" r="11" fill="#fff0a6" />
              <circle cx="31" cy="-20" r="4" fill="#122e3b" />
              <circle cx="31" cy="20" r="4" fill="#122e3b" />
            </g>
          </svg>
        </div>

        <div className={styles.dark} />
        {PARTS.map(({ name, x, y, px, py }) => (
          <i
            key={name}
            className={styles.glint}
            data-found={found.includes(name) || undefined}
            style={
              {
                "--left": `${x}%`,
                "--top": `${y}%`,
                "--phone-left": `${px}%`,
                "--phone-top": `${py}%`,
              } as CSSProperties
            }
          />
        ))}
        <div
          role="group"
          aria-label="Torch"
          className={styles.torch}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            dragging.current = true;
          }}
          onPointerUp={() => (dragging.current = false)}
          onPointerCancel={() => (dragging.current = false)}
        >
          {(["x", "y"] as const).map((axis) => (
            <input
              key={axis}
              type="range"
              className="sr-only"
              aria-label={
                axis === "x" ? "Torch, left to right" : "Torch, top to bottom"
              }
              min="0"
              max="100"
              step="4"
              defaultValue="52"
              onChange={(event) =>
                nudge(axis, event.target.value, event.timeStamp)
              }
            />
          ))}
        </div>

        <SceneCopy
          id="year-two"
          year="Year two"
          title="Follow the light."
          status={
            done
              ? "All three, and the power’s back."
              : found.length
                ? `${found.length} of 3 found. Look for a glint in the dark.`
                : "Move the torch and lead the robot to the parts."
          }
        >
          Load-shedding, and three parts have rolled off Arif’s desk. Luckily
          his robot chases light. It has two optical sensors from {sensors.code}{" "}
          and two motors from {motors.code}.
        </SceneCopy>

        <div className={styles.devices}>
          <div className={cn(scene.device, styles.panel)}>
            <p className="text-xs font-semibold">Light sensors</p>
            <dl ref={readout}>
              <div>
                <dt>Left</dt>
                <dd aria-hidden="true">0</dd>
              </div>
              <div>
                <dt>Right</dt>
                <dd aria-hidden="true">0</dd>
              </div>
            </dl>
            <ul aria-label="Parts found">
              {PARTS.map(({ name }) => (
                <li key={name} data-found={found.includes(name) || undefined}>
                  <Part name={name} />
                  <span className="sr-only">
                    {name}: {found.includes(name) ? "found" : "missing"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className={cn(scene.device, styles.timer)}>
            <p className="text-xs font-semibold">Focus</p>
            <p
              className={styles.ring}
              style={{ "--left": 1 - found.length / 3 } as CSSProperties}
            >
              <span>{["25:00", "16:40", "08:20", "Done"][found.length]}</span>
            </p>
            <p className={scene.sample}>{sensors.code} · Sample</p>
          </div>
        </div>
      </div>
    </section>
  );
}

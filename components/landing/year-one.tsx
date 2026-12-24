"use client";

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { gsap } from "gsap";
import { cn } from "@/lib/utils";
import { CalendarDays } from "lucide-react";
import { SceneCopy, trackScroll, type Course } from "./scene";
import Student from "./student";
import scene from "./scene.module.css";
import styles from "./year-one.module.css";

const WIDTH = 900;
const HEIGHT = 460;
const PINS = [13, 12, 11, 10, 9];
const ANSWER = 13;
const START = 12;
const HOLE = 285;
const holeX = (pin: number) => 334 + (ANSWER - pin) * 76;
const wire = (x: number, y: number) =>
  `M490 178C520 ${y - 10} ${x} ${y - 150} ${x} ${y - 46}`;
const plug = (x: number, y: number) => `translate(${x} ${y})`;

function Room() {
  return (
    <svg
      className={styles.decor}
      viewBox="0 0 640 520"
      preserveAspectRatio="xMaxYMax meet"
      aria-hidden="true"
    >
      <g stroke="#122e3b" strokeWidth="3" strokeLinejoin="round">
        <rect x="250" y="176" width="360" height="14" fill="#a8703f" />
        <path d="M290 190v26h16M570 190v26h-16" fill="none" />
        {[
          ["#0f766e", 26, 104],
          ["#df8639", 22, 88],
          ["#42739d", 30, 112],
          ["#f2bd58", 20, 94],
          ["#17384c", 26, 100],
        ].map(([fill, width, height], i) => (
          <rect
            key={i}
            x={270 + i * 31}
            y={176 - Number(height)}
            width={width}
            height={height}
            fill={String(fill)}
          />
        ))}
        <rect x="448" y="112" width="70" height="64" rx="4" fill="#d6a56c" />
        <path d="M448 132h70M476 112v20h14v-20" fill="none" />
        <circle cx="565" cy="140" r="36" fill="#7dc6b7" />
        <circle cx="565" cy="140" r="12" fill="#def2ea" />
        {Array.from({ length: 8 }, (_, i) => (
          <circle
            key={i}
            cx={565 + 24 * Math.cos((i * Math.PI) / 4)}
            cy={140 + 24 * Math.sin((i * Math.PI) / 4)}
            r="4"
            fill="#def2ea"
          />
        ))}
        <rect x="98" y="250" width="150" height="180" fill="#fff5d6" />
        <path
          d="M120 330h22v-34h26v34h22v-34h26v34h14"
          fill="none"
          stroke="#0f766e"
          strokeWidth="5"
        />
      </g>
      <text
        x="173"
        y="392"
        textAnchor="middle"
        fontFamily="monospace"
        fontSize="28"
        fontWeight="bold"
        fill="#174551"
      >
        V = IR
      </text>
    </svg>
  );
}

function View() {
  return (
    <svg
      className={styles.window}
      viewBox="0 0 280 320"
      aria-hidden="true"
      preserveAspectRatio="xMidYMin meet"
    >
      <rect width="280" height="320" rx="6" fill="#bfe6ee" />
      <circle cx="196" cy="96" r="34" fill="#ffdf8a" />
      <g className={styles.sky}>
        <rect width="280" height="320" rx="6" fill="#14343f" />
        <path
          d="M206 58a36 36 0 1 0 22 62a30 30 0 0 1-22-62"
          fill="#e9f3e6"
          stroke="none"
        />
        {[
          [44, 52],
          [92, 104],
          [128, 40],
          [58, 158],
          [246, 178],
          [150, 150],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="2.4" fill="#cfe5e2" />
        ))}
      </g>
      <path
        d="M0 320V236H38V206H88V236H150V190H206V236H280V320Z"
        fill="#2f6a69"
      />
      <path
        d="M52 222h10m14 0h-4M164 208h12m10 0h10M20 262h12m40 0h12m84 0h12m40 0h12"
        stroke="#ffd874"
        strokeWidth="9"
      />
      <path
        d="M140 0V320M0 150H280M4 4H276V316H4Z"
        fill="none"
        stroke="#e4efec"
        strokeWidth="10"
      />
    </svg>
  );
}

function Circuit({ lit }: { lit: boolean }) {
  return (
    <>
      <ellipse cx="450" cy="440" rx="270" ry="16" fill="#0b181b" opacity=".3" />
      <g stroke="#073749" strokeWidth="3" strokeLinejoin="round">
        <rect x="216" y="270" width="478" height="172" rx="12" fill="#062f3c" />
        <rect x="216" y="262" width="478" height="172" rx="12" fill="#008997" />
        <rect x="196" y="348" width="62" height="56" rx="5" fill="#dae7e8" />
        <rect x="240" y="272" width="432" height="28" rx="3" fill="#102b35" />
        <rect x="430" y="362" width="190" height="42" rx="4" fill="#112e3a" />
        <path
          d="M446 362v-9m24 9v-9m24 9v-9m24 9v-9m24 9v-9m24 9v-9m24 9v-9M446 404v9m24-9v9m24-9v9m24-9v9m24-9v9m24-9v9m24-9v9"
          stroke="#cbdddf"
          strokeWidth="6"
        />
      </g>
      <text x="284" y="390" fontSize="28" fontWeight="bold" fill="#fff">
        Arduino
      </text>
      {[...PINS, 0].map((pin) => {
        const x = pin ? holeX(pin) : 258;
        return (
          <g key={pin}>
            <rect
              x={x - 7}
              y={HOLE - 7}
              width="14"
              height="14"
              fill="#e7c582"
            />
            <rect x={x - 4} y={HOLE - 4} width="8" height="8" fill="#0b181b" />
            <text
              x={x}
              y="330"
              textAnchor="middle"
              fontSize="24"
              fontWeight="600"
              fill="#fff"
            >
              {pin || "GND"}
            </text>
          </g>
        );
      })}
      <g stroke="#122e3b" strokeWidth="3" strokeLinejoin="round">
        <path d="M440 110V176M460 110V176" stroke="#dbe6e6" strokeWidth="5" />
        <rect x="350" y="156" width="200" height="54" rx="6" fill="#f4f1e6" />
        <path
          d="M368 172h164M368 183h164M368 194h164"
          stroke="#9fb0ae"
          strokeDasharray="4 8"
        />
        <path
          d="M424 102V66a26 26 0 0 1 52 0V102Z"
          fill={lit ? "#fff0a6" : "#a94b3c"}
        />
        <rect x="418" y="100" width="64" height="12" rx="4" fill="#d9713f" />
        <path
          d="M436 88V70a14 14 0 0 1 10-13"
          fill="none"
          stroke="#fff"
          strokeOpacity=".75"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>
      <path
        d="M410 178C380 260 258 150 258 278"
        fill="none"
        stroke="#0b181b"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M410 178C380 260 258 150 258 278"
        fill="none"
        stroke="#52707a"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </>
  );
}

type Point = { x: number; y: number };

function place(lead: SVGGElement, { x, y }: Point) {
  for (const path of lead.querySelectorAll(":scope > path"))
    path.setAttribute("d", wire(x, y));
  lead.lastElementChild!.setAttribute("transform", plug(x, y));
}
function settle(lead: SVGGElement, position: Point, pin: number) {
  gsap.to(position, {
    x: holeX(pin),
    y: HOLE,
    duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0
      : 0.35,
    ease: "back.out(1.6)",
    overwrite: true,
    onUpdate: () => place(lead, position),
  });
}

export default function YearOne({
  lab,
  arduino,
}: {
  lab: Course;
  arduino: Course;
}) {
  const section = useRef<HTMLElement>(null);
  const bench = useRef<HTMLDivElement>(null);
  const lead = useRef<SVGGElement>(null);
  const position = useRef({ x: holeX(START), y: HOLE });
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const [pin, setPin] = useState(START);
  const [portal, setPortal] = useState(false);
  const lit = pin === ANSWER;

  function connect(target: number) {
    setPin(target);
    if (target !== ANSWER) setPortal(false);
    settle(lead.current!, position.current, target);
  }

  useEffect(() => {
    const target = section.current!;
    const cable = lead.current!;
    const plugged = position.current;
    let last = 0;
    const stop = trackScroll(target, (progress) => {
      const dawn = Math.max(0, Math.min(1, (progress - 0.76) / 0.2));
      target.style.setProperty("--dawn", String(dawn));
      target.toggleAttribute("data-day", dawn > 0.4);
      // Arif finds the pin himself if the visitor scrolls on.
      if (last < 0.56 && progress >= 0.56 && !drag.current) {
        setPin(ANSWER);
        settle(cable, plugged, ANSWER);
      }
      last = progress;
    });
    return () => {
      stop();
      gsap.killTweensOf(plugged);
    };
  }, []);

  // Let the light flash before the laptop moves on to tomorrow's lab.
  useEffect(() => {
    if (!lit) return;
    const timer = setTimeout(() => setPortal(true), 2800);
    return () => clearTimeout(timer);
  }, [lit]);

  function grab(event: PointerEvent<HTMLLabelElement>, from: number) {
    drag.current = null;
    if (event.button || from !== pin) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, moved: false };
  }
  function pull(event: PointerEvent<HTMLLabelElement>) {
    const start = drag.current;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!start.moved && Math.hypot(dx, dy) < 5) return;
    start.moved = true;
    gsap.killTweensOf(position.current);
    const scale = WIDTH / bench.current!.clientWidth;
    position.current.x = Math.max(190, Math.min(710, holeX(pin) + dx * scale));
    position.current.y = Math.max(150, Math.min(400, HOLE - 14 + dy * scale));
    place(lead.current!, position.current);
  }
  function drop() {
    if (!drag.current?.moved) return;
    const { x, y } = position.current;
    const nearest = PINS.reduce((a, b) =>
      Math.abs(holeX(b) - x) < Math.abs(holeX(a) - x) ? b : a,
    );
    const close = Math.abs(holeX(nearest) - x) < 45 && Math.abs(y - HOLE) < 90;
    connect(close ? nearest : pin);
  }
  function cancel() {
    if (drag.current?.moved) settle(lead.current!, position.current, pin);
    drag.current = null;
  }
  // The click that ends a drag would otherwise reselect the old pin.
  function click(event: MouseEvent) {
    if (drag.current?.moved) event.preventDefault();
    drag.current = null;
  }

  return (
    <section
      ref={section}
      className={cn(scene.scene, styles.room)}
      data-lit={lit || undefined}
      aria-labelledby="year-one"
    >
      <div className={scene.stage}>
        <div className={styles.wall}>
          <Room />
          <svg
            className={styles.arif}
            viewBox="-110 -120 220 410"
            aria-hidden="true"
          >
            <Student />
          </svg>
          <div className={styles.desk} />
        </div>
        <div className={styles.night} />
        <View />

        <SceneCopy
          id="year-one"
          year="Year one"
          title="One tiny light."
          status={
            lit
              ? "One pin number later, it flashes. He checks tomorrow’s lab before bed."
              : pin === START
                ? "Drag the wire to the pin his code uses."
                : `Nothing on pin ${pin}. Check the code again.`
          }
          hint={!lit && "Or keep scrolling. Arif will work it out."}
        >
          Arduino isn’t on the syllabus until {arduino.code}, in third year.
          Arif can’t wait that long, but his first LED won’t blink.
        </SceneCopy>

        <div className={styles.laptop}>
          <div className={styles.screen}>
            {portal ? (
              <div className={styles.portal}>
                <p className="flex items-center gap-2 font-semibold">
                  <CalendarDays className="text-primary size-4" aria-hidden />
                  Tomorrow’s lab
                </p>
                <div className={styles.lab}>
                  <span>10:30 AM</span>
                  <p>
                    <span className={styles.course}>{lab.code} · Lab</span>
                    <strong>{lab.title}</strong>
                    <span>Room 204</span>
                  </p>
                </div>
                <p className="text-muted-foreground text-xs">
                  <span className="max-[899px]:hidden">Mechowarts · </span>
                  Sample data
                </p>
              </div>
            ) : (
              <pre className={styles.code}>
                <span>int</span> led = <mark>13</mark>;{"\n"}
                <span>void</span> loop() {"{\n"}
                {"  "}blink(led);{"\n}"}
              </pre>
            )}
          </div>
        </div>

        <div className={styles.bench} ref={bench}>
          <div className={styles.glow} />
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            className={styles.circuit}
            aria-hidden="true"
          >
            <Circuit lit={lit} />
            <g ref={lead} fill="none" strokeLinecap="round">
              <path
                d={wire(holeX(START), HOLE)}
                stroke="#0b181b"
                strokeWidth="12"
              />
              <path
                d={wire(holeX(START), HOLE)}
                stroke="#f2a345"
                strokeWidth="7"
              />
              <g transform={plug(holeX(START), HOLE)}>
                <rect x="-3" y="-16" width="6" height="18" fill="#dbe6e6" />
                <rect
                  x="-12"
                  y="-54"
                  width="24"
                  height="40"
                  rx="5"
                  fill="#f2a345"
                  stroke="#0b181b"
                  strokeWidth="3"
                />
                <path d="M-5-42H5M-5-34H5" stroke="#0b181b" strokeWidth="3" />
              </g>
            </g>
          </svg>
          <fieldset>
            <legend className="sr-only">Arduino pin for the LED wire</legend>
            {PINS.map((number) => (
              <label
                key={number}
                className={styles.pin}
                style={{ left: `${(holeX(number) / WIDTH) * 100}%` }}
                data-plugged={number === pin || undefined}
                onPointerDown={(event) => grab(event, number)}
                onPointerMove={pull}
                onPointerUp={drop}
                onPointerCancel={cancel}
                onClick={click}
              >
                <input
                  type="radio"
                  name="pin"
                  className="sr-only"
                  checked={number === pin}
                  onChange={() => connect(number)}
                />
                <span className="sr-only">Pin {number}</span>
              </label>
            ))}
          </fieldset>
        </div>
      </div>
      <span id="features" className={styles.anchor} />
    </section>
  );
}

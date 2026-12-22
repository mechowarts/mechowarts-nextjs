"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Button } from "@/components/ui/button";
import styles from "@/app/home.module.css";

const roads = [
  [
    "Robotics",
    "Arif joins a robotics lab. His first assignment is to teach a gripper to handle fragile fruit.",
  ],
  [
    "Research",
    "Arif starts graduate research on soft grippers. How little pressure does it take to hold a strawberry?",
  ],
  [
    "Industry",
    "Arif joins a factory automation team. He’s back to reading sensors, this time on a production line.",
  ],
  [
    "Startup",
    "Arif and his teammates build a low-cost sorting machine for local fruit growers.",
  ],
] as const;

function Student({
  friend = 0,
  graduate = false,
}: {
  friend?: number;
  graduate?: boolean;
}) {
  const skin = ["#c57d56", "#945438", "#e8a473"][friend];
  const shirt = graduate
    ? "#162f41"
    : ["#108c80", "#dc9041", "#42739d"][friend];
  return (
    <g stroke="#122e3b" strokeWidth="3" strokeLinejoin="round">
      {!friend && (
        <rect x="-79" y="70" width="135" height="118" rx="29" fill="#df8639" />
      )}
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${side * 28} 158)`}>
          <g data-leg={side}>
            <path
              d="M-23 0H23L16 107H-16Z"
              fill={side === 1 ? "#29445c" : "#1a3249"}
            />
            <path d="M-17 99H16L36 114V123H-18Z" fill="#fef8eb" />
            <path d="M-17 117H34" />
          </g>
        </g>
      ))}
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${side * 53} 89)`}>
          <g data-sleeve={side}>
            <path
              d={`M0 0l${side * 20} 80`}
              stroke={skin}
              strokeWidth="22"
              strokeLinecap="round"
            />
            <path
              d={`M0 0l${side * 11} 44`}
              stroke={shirt}
              strokeWidth="32"
              strokeLinecap="round"
            />
          </g>
        </g>
      ))}
      <path
        d="M-59 170L-65 94Q-64 69-26 55H26Q64 69 65 94L59 170Z"
        fill={shirt}
      />
      {!friend && (
        <>
          <path
            d="M-47 67Q-29 114-40 168M47 67Q29 114 40 168"
            fill="none"
            stroke="#163c45"
            strokeWidth="12"
          />
          <g data-gown="" opacity={graduate ? 1 : 0}>
            <path d="M-56 70L-83 210H83L56 70L0 104Z" fill="#17384c" />
            <path
              d="M-42 68L-8 112V203M42 68L8 112V203"
              fill="none"
              stroke="#e7b451"
              strokeWidth="10"
            />
          </g>
        </>
      )}
      <path d="M-26 34V62Q0 103 26 62V34" fill={skin} />
      <path
        d="M-26 58L0 84L26 58L45 65L0 115L-45 65Z"
        fill={graduate ? "#f2bd58" : "#f5faf9"}
      />
      <path
        d="M-54-12Q-72-18-64 8Q-60 21-49 18Q-40 51 0 55Q40 51 49 18Q66 20 66-2Q65-20 52-10L53-42L0-65L-55-42Z"
        fill={skin}
      />
      <path
        d={
          friend !== 2
            ? "M-54 1Q-67-22-56-43L-71-50Q-53-55-43-70L-50-78Q-25-73-8-89L-4-78Q44-89 54-49Q69-40 54 0L42-34Q8-19-19-31L-13-19L-41-35Z"
            : "M-54 0L-60-42Q-55-75-23-71L-30-83Q-9-76 9-81Q50-91 59-48L54 0L44-37L27-48Q6-29-36-35L-43-9Z"
        }
        fill="#142b3a"
      />
      {[-21, 21].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="1" rx="3" ry="5" fill="#102633" />
          <path
            d={`M${x - 7} -13q7-4 14 0`}
            fill="none"
            strokeLinecap="round"
          />
          {friend !== 1 && <circle cx={x} cy="1" r="17" fill="none" />}
        </g>
      ))}
      {friend !== 1 && <path d="M-4 1H4" />}
      <path d="M-10 29Q0 38 11 28" fill="none" strokeLinecap="round" />
      {(graduate || !friend) && (
        <g data-hat="" opacity={graduate ? 1 : 0}>
          <path d="M-55-72V-46Q0-69 55-46V-72" fill="#173f52" />
          <path d="M-95-79L0-113L95-79L0-47Z" fill="#20475c" />
          <path
            d="M0-80L73-69V-23"
            stroke="#ffc557"
            fill="none"
            strokeWidth="5"
          />
          <path d="M73-30L66-9H80Z" fill="#ffc557" stroke="none" />
        </g>
      )}
    </g>
  );
}

function Board() {
  return (
    <g transform="translate(194 305) rotate(-7 105 68)">
      <rect x="0" y="6" width="212" height="135" rx="9" fill="#133540" />
      <rect
        width="212"
        height="135"
        rx="9"
        fill="#008997"
        stroke="#073749"
        strokeWidth="3"
      />
      <rect
        x="-14"
        y="27"
        width="52"
        height="38"
        rx="4"
        fill="#dae7e8"
        stroke="#55717e"
        strokeWidth="3"
      />
      <rect x="-6" y="94" width="40" height="28" rx="5" fill="#162e3e" />
      {[7, 115].map((y) => (
        <g key={y}>
          <rect x="48" y={y} width="155" height="13" fill="#102b35" />
          {Array.from({ length: 15 }, (_, i) => (
            <rect
              key={i}
              x={53 + i * 10}
              y={y + 4}
              width="4"
              height="5"
              fill="#e7c582"
            />
          ))}
        </g>
      ))}
      {Array.from({ length: 13 }, (_, i) => (
        <rect
          key={i}
          x={88 + i * 8}
          y="68"
          width="4"
          height="40"
          fill="#cbdddf"
        />
      ))}
      <rect x="82" y="73" width="111" height="30" rx="3" fill="#112e3a" />
      <text x="82" y="53" fontSize="18" fontWeight="bold" fill="white">
        Arduino
      </text>
      <circle
        cx="181"
        cy="46"
        r="26"
        fill="url(#light)"
        className={styles.led}
      />
      <circle cx="181" cy="46" r="6" fill="#ffec8b" />
    </g>
  );
}

function Landscape({ step, road }: { step: number; road: number }) {
  return (
    <div className={styles.landscape} data-stop="">
      <svg viewBox="0 0 600 490" className={styles.art} aria-hidden="true">
        {step === 0 && (
          <defs>
            <radialGradient id="light">
              <stop stopColor="#fff398" />
              <stop offset="1" stopColor="#ffcd36" stopOpacity="0" />
            </radialGradient>
          </defs>
        )}
        <path
          fill="#def2ea"
          d="M29 362Q-4 307 70 244T194 95Q247 11 350 85T505 172Q616 198 560 330Q536 410 333 393T29 362"
        />
        <circle cx={step % 2 ? 145 : 433} cy="103" r="65" fill="#ffdf8a" />
        <g fill="#b8ded6">
          <path d="M54 370V255H122V203H188V303H380V208H446V236H530V370Z" />
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              d={`M${66 + i * 39} 319v35`}
              stroke="#f6fffc"
              strokeWidth="17"
            />
          ))}
        </g>
        <path
          fill="#85cabb"
          d="M8 377Q59 370 31 303Q22 257 50 257T92 320Q119 290 126 365L486 356Q489 302 515 314Q529 238 555 280T566 377Z"
        />
        <ellipse fill="#c6e7df" cx="300" cy="381" rx="290" ry="25" />
        <g fill="#d29939">
          {[65, 185, 452, 547].map((x, i) => (
            <path
              key={x}
              transform={`translate(${x} ${70 + (i % 2) * 92})`}
              d="M0-16Q1-1 12 0Q1 1 0 16Q-1 1-12 0Q-1-1 0-16"
            />
          ))}
        </g>
        {step === 0 && (
          <g>
            <path
              d="M37 248C-22 261 28 344 6 361S15 397 95 396"
              fill="none"
              stroke="#386370"
              strokeWidth="6"
            />
            <g transform="translate(-112 -29) scale(.78)">
              <Board />
            </g>
            <path
              d="M192 211l22-25m-13 46 31-6m-48-33 4-25"
              stroke="#dc9521"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </g>
        )}
        {step === 1 && (
          <g>
            <path
              d="M346 164h37v-48h40v48h31v-48h43v48h34"
              stroke="#0f766e"
              strokeWidth="6"
              fill="none"
            />
            <text
              x="368"
              y="220"
              fontFamily="monospace"
              fontSize="28"
              fontWeight="bold"
              fill="#174551"
            >
              V = IR
            </text>
            <g transform="translate(25 -66)">
              {" "}
              <g transform="translate(357 325) rotate(8)">
                <rect width="162" height="121" rx="6" fill="#fff5d6" />
                <path stroke="#e3985c" strokeWidth="3" d="M81 0V121" />
                <path
                  stroke="#669793"
                  strokeWidth="4"
                  d="M12 20H68M12 34H60M12 48H68M12 62H53M12 76H68M97 22H150M97 88H150"
                />
                <path
                  d="M94 58Q106 22 120 58T148 58"
                  stroke="#126d69"
                  strokeWidth="4"
                  fill="none"
                />
              </g>
            </g>
          </g>
        )}
        {step >= 2 && step <= 3 && (
          <g>
            <g
              transform={
                step === 2
                  ? "translate(90 197) scale(.65)"
                  : "translate(145 185) scale(.69)"
              }
            >
              <Student friend={1} graduate={step === 3} />
            </g>
            <g
              transform={
                step === 2
                  ? "translate(231 189) scale(.68)"
                  : "translate(452 185) scale(.69)"
              }
            >
              <Student friend={2} graduate={step === 3} />
            </g>
          </g>
        )}
        {step === 2 && (
          <g
            transform="translate(331 116) scale(.58)"
            stroke="#142f3b"
            strokeLinejoin="round"
          >
            <path d="M175 426L237 317" strokeWidth="39" fill="none" />
            <path
              d="M175 426L237 317"
              stroke="#f1b556"
              strokeWidth="26"
              fill="none"
            />
            <g data-robot="">
              <path d="M237 317L355 385" strokeWidth="39" fill="none" />
              <path
                d="M237 317L355 385"
                stroke="#f1b556"
                strokeWidth="26"
                fill="none"
              />
              <rect
                x="400"
                y="365"
                width="57"
                height="57"
                rx="5"
                fill="#d67947"
              />
              <path
                d="M355 385L391 359H433M355 385L391 428H433"
                fill="none"
                stroke="#d5ece8"
                strokeWidth="12"
              />
              <circle cx="355" cy="385" r="15" fill="#60daca" strokeWidth="5" />
            </g>
            <circle cx="237" cy="317" r="20" fill="#e7f3ed" strokeWidth="7" />
            <rect
              x="115"
              y="419"
              width="120"
              height="30"
              rx="8"
              fill="#60daca"
            />
          </g>
        )}

        {step === 3 && (
          <g>
            {Array.from({ length: 48 }, (_, i) => (
              <rect
                key={i}
                x={10 + ((i * 41) % 575)}
                y={20 + ((i * 73) % 175)}
                width="6"
                height="14"
                rx="2"
                transform={`rotate(${i * 47} ${10 + ((i * 41) % 575)} ${20 + ((i * 73) % 175)})`}
                fill={["#e29834", "#17948a", "#ed875c"][i % 3]}
              />
            ))}
          </g>
        )}
        {step === 4 && (
          <g transform="translate(0 32) scale(1 .97)">
            {" "}
            {roads.map(([name], i) => {
              const x = 78 + i * 148;
              const path = `M300 236C300 315 ${x} 296 ${x} 409`;
              return (
                <g key={name} opacity={road === i ? 1 : 0.6}>
                  <path
                    d={path}
                    stroke={road === i ? "#fac567" : "#54888d"}
                    strokeWidth="24"
                    fill="none"
                  />
                  <path
                    d={path}
                    stroke="#fff"
                    strokeDasharray="8 7"
                    strokeWidth="2"
                    fill="none"
                  />
                  {road === i && (
                    <circle
                      key={name}
                      className={styles.traveler}
                      r="10"
                      fill="#fff5cf"
                      stroke="#bb7622"
                      strokeWidth="3"
                      style={{ offsetPath: 'path("' + path + '")' }}
                    />
                  )}
                  <circle
                    cy="409"
                    cx={x}
                    r="10"
                    fill={road === i ? "#ffdf85" : "#d0efeb"}
                  />
                  <text
                    x={x}
                    y="456"
                    textAnchor="middle"
                    fontSize="21"
                    fontWeight="600"
                    fill={road === i ? "#87510a" : "#123b43"}
                  >
                    {name}
                  </text>
                </g>
              );
            })}
          </g>
        )}
      </svg>
      <svg
        className={styles.resting}
        viewBox="-110 -120 220 410"
        aria-hidden="true"
      >
        <Student graduate={step >= 3} />
      </svg>
    </div>
  );
}

type Stop = { x: number; y: number; width: number };
const clamp = (n: number) => Math.max(0, Math.min(1, n));
function smooth(n: number) {
  const t = clamp(n);
  return t * t * (3 - 2 * t);
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// Each curve runs from one pair of feet to the next. On phones the
// path bends around the text instead of crossing through it.
export function positionOnRoute(a: Stop, b: Stop, t: number, narrow: boolean) {
  const travel = Math.sin(Math.PI * t);
  const x = narrow
    ? mix(mix(a.x, 0, smooth(t / 0.24)), b.x, smooth((t - 0.74) / 0.26))
    : mix(a.x, b.x, smooth((t - 0.32) / 0.36));
  const y = mix(a.y, b.y, 0.38 * t + 0.62 * smooth(t));
  const size =
    mix(a.width, b.width, t) *
    (narrow ? 1 - 0.73 * smooth(travel * 1.8) : 1 - 0.44 * travel);
  return { x, y, size };
}
function follow(root: HTMLDivElement) {
  const walker = root.querySelector<SVGSVGElement>("[data-walker]")!;
  const trail = root.querySelector<SVGPathElement>("[data-trail]")!;
  const stops = Array.from(
    root.querySelectorAll<SVGSVGElement>("[data-stop] svg:last-child"),
  );
  const hat = walker.querySelector<SVGGElement>("[data-hat]")!;
  const gown = walker.querySelector<SVGGElement>("[data-gown]")!;
  const arm = root.querySelector<SVGGElement>("[data-robot]")!;
  const limbs = walker.querySelectorAll<SVGGElement>(
    "[data-leg],[data-sleeve]",
  );
  let points: Stop[] = [];
  let narrow = false;
  function measure() {
    const box = root.getBoundingClientRect();
    narrow = window.innerWidth < 900;
    points = stops.map((stop) => {
      const r = stop.getBoundingClientRect();
      return {
        x: r.left + r.width / 2 - box.left,
        y: r.bottom - box.top,
        width: r.width,
      };
    });
    let d = "";
    points.slice(1).forEach((b, i) => {
      for (let k = 0; k <= 80; k++) {
        const { x, y } = positionOnRoute(points[i], b, k / 80, narrow);
        d += (d ? "L" : "M") + x + " " + y;
      }
    });
    trail.setAttribute("d", d);
    draw();
  }
  function draw() {
    const eye =
      window.innerHeight * (narrow ? 0.56 : 0.63) -
      root.getBoundingClientRect().top;
    let i = 0;
    while (i < points.length - 2 && eye > points[i + 1].y) i++;
    const a = points[i],
      b = points[i + 1];
    const raw = clamp((eye - a.y) / Math.max(1, b.y - a.y));
    // Linger at the workbench while its caption scrolls into view.
    const t = smooth((raw - 0.14) / 0.72);
    const { x, y, size } = positionOnRoute(a, b, t, narrow);
    const stride = Math.sin(t * Math.PI * 12) * Math.sin(t * Math.PI);
    const lift = smooth((eye - points[2].y + 170) / 270);
    arm.setAttribute("transform", `rotate(${-32 * lift} 237 317)`);
    const graduate = smooth((i + t - 2.6) / 0.4);
    walker.style.transform = `translate3d(${x}px,${y - Math.abs(stride) * size * 0.055}px,0) translate(-50%,-100%) scale(${size / 120}) rotate(${stride * 4}deg)`;
    limbs.forEach((limb) => {
      const direction = limb.dataset.leg
        ? Number(limb.dataset.leg)
        : -Number(limb.dataset.sleeve);
      const rise = limb.dataset.leg ? Math.max(0, direction * stride) * 16 : 0;
      limb.setAttribute(
        "transform",
        `translate(0 ${-rise}) rotate(${direction * stride * 23})`,
      );
    });
    hat.setAttribute(
      "transform",
      `translate(0 ${-175 * (1 - graduate)}) rotate(${-35 * (1 - graduate)})`,
    );
    hat.style.opacity = String(graduate);
    gown.style.opacity = String(graduate);
    trail.style.strokeDasharray = `${(i + t) / (points.length - 1)} 1`;
  }
  measure();
  root.dataset.moving = "";
  const observer = new ResizeObserver(measure);
  observer.observe(root);
  const trigger = ScrollTrigger.create({
    trigger: root,
    start: "top bottom",
    end: "bottom top",
    onRefresh: measure,
    onUpdate: draw,
  });
  return () => {
    trigger.kill();
    observer.disconnect();
    arm.removeAttribute("transform");
    delete root.dataset.moving;
  };
}

export default function Journey({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [road, setRoad] = useState(0);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () =>
      follow(root.current!),
    );
    return () => media.revert();
  }, []);
  const ending = (
    <div>
      <p className="text-primary font-mono text-xs font-semibold tracking-wider uppercase">
        Beyond RUET
      </p>
      <h3 className="mt-4 text-3xl font-semibold tracking-tight">
        Which road would you take?
      </h3>
      <p className="text-muted-foreground mt-3 leading-relaxed">
        Arif chooses robotics. Try another path to see where that first blinking
        light could lead.
      </p>
      <div className="my-5 flex flex-wrap gap-2">
        {roads.map(([name], i) => (
          <Button
            key={name}
            type="button"
            variant={i === road ? "default" : "outline"}
            aria-pressed={i === road}
            onClick={() => setRoad(i)}
          >
            {name}
          </Button>
        ))}
      </div>
      <p
        className="bg-secondary text-secondary-foreground min-h-28 rounded-xl p-4 leading-relaxed"
        aria-live="polite"
      >
        {roads[road][1]}
      </p>
    </div>
  );
  return (
    <div className={styles.story} ref={root}>
      <svg className={styles.trail} aria-hidden="true">
        <path
          data-trail=""
          pathLength="1"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      {[...Children.toArray(children), ending].map((body, index) => (
        <article key={index} className={styles.chapter}>
          <Landscape step={index} road={road} />
          {body}
        </article>
      ))}
      <svg
        className={styles.walker}
        data-walker=""
        viewBox="-110 -120 220 410"
        aria-hidden="true"
      >
        <Student />
      </svg>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Arm, { Block, TABLE, withinReach } from "@/components/landing/arm";
import Campus from "@/components/landing/campus";
import Student, { Cap } from "@/components/landing/student";
import styles from "./story-art.module.css";

const INK = "#122e3b";
const frame = {
  viewBox: "0 0 800 900",
  preserveAspectRatio: "xMidYMax meet",
  "aria-hidden": true,
} as const;

/** Year one: a night desk, and an LED that finally blinks. */
export function Light() {
  return (
    <svg {...frame}>
      <defs>
        <radialGradient id="story-glow">
          <stop offset="0" stopColor="#ffd66e" stopOpacity=".75" />
          <stop offset="1" stopColor="#ffd66e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g stroke={INK} strokeWidth="4" strokeLinejoin="round">
        <rect x="470" y="300" width="260" height="250" fill="#0d2730" />
        <path
          d="M640 336a40 40 0 1 0 25 70a33 33 0 0 1-25-70"
          fill="#e9f3e6"
          stroke="none"
        />
        <g fill="#cfe5e2" stroke="none">
          <circle cx="506" cy="340" r="3" />
          <circle cx="548" cy="392" r="3" />
          <circle cx="572" cy="332" r="3" />
          <circle cx="700" cy="456" r="3" />
        </g>
        <path
          d="M472 548V486H510V460H556V486H610V446H664V486H728V548Z"
          fill="#2f6a69"
          stroke="none"
        />
        <path
          d="M524 476h10m90-12h12m12 0h8M490 506h12m126 2h12m44 0h12"
          stroke="#ffd874"
          strokeWidth="8"
        />
        <path
          d="M600 300V550M470 425H730M470 300H730V550H470Z"
          fill="none"
          stroke="#e4efec"
          strokeWidth="9"
        />
        <rect x="66" y="330" width="130" height="150" fill="#fff5d6" />
        <path
          d="M86 402h18v-30h22v30h20v-30h22v30h12"
          fill="none"
          stroke="#0f766e"
          strokeWidth="5"
        />
      </g>
      <text
        x="131"
        y="454"
        textAnchor="middle"
        fontFamily="monospace"
        fontSize="26"
        fontWeight="bold"
        fill="#174551"
      >
        V = IR
      </text>
      <g transform="translate(225 560) scale(1.15)">
        <Student />
      </g>
      <g stroke={INK} strokeWidth="4" strokeLinejoin="round">
        <rect x="-900" y="730" width="2600" height="190" fill="#8b5a30" />
        <rect x="-900" y="716" width="2600" height="34" fill="#a8703f" />
        <rect
          x="322"
          y="566"
          width="232"
          height="146"
          rx="8"
          fill="#0b181b"
          stroke="#c4d3d8"
          strokeWidth="8"
        />
        <path d="M296 712H580L596 730H280Z" fill="#c4d3d8" />
      </g>
      <g fontFamily="monospace" fontSize="21" fontWeight="600" fill="#7de3d4">
        <text x="342" y="606">
          int led = <tspan fill="#ffd66e">13</tspan>;
        </text>
        <text x="342" y="640">
          void loop() {"{"}
        </text>
        <text x="342" y="670" xmlSpace="preserve">
          {"  blink(led);"}
        </text>
        <text x="342" y="698">
          {"}"}
        </text>
      </g>
      <g strokeLinejoin="round">
        <path
          d="M590 722Q612 700 628 716"
          fill="none"
          stroke="#f2a345"
          strokeWidth="6"
        />
        <g stroke={INK} strokeWidth="4">
          <rect x="622" y="700" width="140" height="34" rx="5" fill="#008997" />
          <path d="M680 640V702M700 640V702" stroke="#dbe6e6" strokeWidth="5" />
          <path d="M662 634V598a28 28 0 0 1 56 0V634Z" fill="#a94b3c" />
          <path
            d="M662 634V598a28 28 0 0 1 56 0V634Z"
            fill="#fff0a6"
            className={styles.lamp}
          />
          <rect x="655" y="630" width="70" height="13" rx="4" fill="#d9713f" />
        </g>
        <text
          x="692"
          y="725"
          textAnchor="middle"
          fontSize="20"
          fontWeight="700"
          fill="#fff"
        >
          13
        </text>
      </g>
      <circle
        cx="690"
        cy="606"
        r="330"
        fill="url(#story-glow)"
        className={styles.glow}
      />
    </svg>
  );
}

/** Year two: no power, and a robot that follows the torch to the lost parts. */
export function Torch() {
  return (
    <svg {...frame}>
      <defs>
        <radialGradient
          id="story-dark"
          gradientUnits="userSpaceOnUse"
          cx="0"
          cy="0"
          r="260"
        >
          <stop offset="0" stopColor="#ffd66e" stopOpacity=".28" />
          <stop offset=".5" stopColor="#0b181b" stopOpacity=".2" />
          <stop offset="1" stopColor="#0b181b" stopOpacity=".9" />
        </radialGradient>
      </defs>
      <rect x="-900" y="-900" width="2600" height="1800" fill="#a04a38" />
      <path
        d="M-900 -720H1700M-900 -540H1700M-900 -360H1700M-900 -180H1700M-900 0H1700M-900 180H1700M-900 360H1700M-900 540H1700M-900 720H1700M-800 -900V900M-640 -900V900M-480 -900V900M-320 -900V900M-160 -900V900M0 -900V900M160 -900V900M320 -900V900M480 -900V900M640 -900V900M800 -900V900M960 -900V900M1120 -900V900M1280 -900V900M1440 -900V900M1600 -900V900"
        stroke="#8a3c2d"
        strokeWidth="4"
      />
      <g stroke={INK} strokeWidth="4" strokeLinejoin="round">
        <g transform="rotate(-6 400 620)">
          <rect x="190" y="500" width="430" height="270" fill="#17796f" />
          <rect
            x="214"
            y="524"
            width="382"
            height="222"
            fill="none"
            stroke="#f2c469"
            strokeWidth="8"
          />
          <path
            d="M405 556L500 635L405 714L310 635Z"
            fill="#f2c469"
            stroke="none"
          />
        </g>
        <g transform="translate(230 400) scale(1.4)">
          <circle
            r="26"
            fill="#0fbea6"
            stroke="#0fbea6"
            strokeWidth="13"
            strokeDasharray="11.7 8.7"
          />
          <circle r="24" fill="#0fbea6" />
          <circle r="9" fill="#eef8f6" />
        </g>
        <g transform="translate(610 535) scale(1.4)">
          <rect x="14" y="-4" width="24" height="8" fill="#eef8f6" />
          <rect x="-28" y="-19" width="44" height="38" rx="7" fill="#c4d3d8" />
          <rect x="-34" y="-12" width="12" height="24" fill="#f1b556" />
        </g>
        <g transform="translate(290 748) scale(1.4)">
          <path d="M-34-7H-6M-30 7H-6" stroke="#dbe6e6" strokeWidth="5" />
          <path d="M-8-17H12A17 17 0 0 1 12 17H-8Z" fill="#ff6f59" />
          <rect x="-14" y="-20" width="9" height="40" rx="3" fill="#d9513f" />
        </g>
      </g>
      <g className={styles.robot}>
        <g stroke={INK} strokeWidth="4" strokeLinejoin="round">
          <rect x="-36" y="-52" width="52" height="20" rx="7" fill="#22363c" />
          <rect x="-36" y="32" width="52" height="20" rx="7" fill="#22363c" />
          <path
            d="M-44-26Q-44-38-30-38H18Q46-34 46 0T18 38H-30Q-44 38-44 26Z"
            fill="#12a594"
          />
          <rect x="-32" y="-18" width="36" height="36" rx="4" fill="#f4f1e6" />
          <circle cx="28" cy="-20" r="11" fill="#fff0a6" />
          <circle cx="28" cy="20" r="11" fill="#fff0a6" />
          <circle cx="31" cy="-20" r="4" fill={INK} />
          <circle cx="31" cy="20" r="4" fill={INK} />
        </g>
      </g>
      <g className={styles.torch}>
        <rect
          x="-1200"
          y="-1200"
          width="2400"
          height="2400"
          fill="url(#story-dark)"
        />
      </g>
    </svg>
  );
}

// The claw's round trip: over the block, down, across, and down on the pad.
const TRIP = [
  [370, 280],
  [450, 285],
  [450, TABLE - 28],
  [480, 275],
  [650, 280],
  [650, TABLE - 28],
  [600, 285],
];
const GRAB = 2;
const RELEASE = 5;

/** Year three: three friends and an arm that moves a block to the pad. */
export function Hands({ moving }: { moving: boolean }) {
  // Without motion the arm holds the block in mid air, which says enough.
  const [t, setT] = useState(3.6);
  useEffect(() => {
    if (!moving) return;
    // Count from the first frame. A frame's time can be earlier than the
    // clock was when it was asked for.
    let begin: number | undefined;
    let id = requestAnimationFrame(function tick(now) {
      begin ??= now;
      const at = ((now - begin) / 900) % (TRIP.length + 1);
      setT(Math.min(at, TRIP.length - 1));
      id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [moving]);
  const leg = Math.min(Math.floor(t), TRIP.length - 2);
  const part = t - leg;
  const ease = part * part * (3 - 2 * part);
  const [from, to] = [TRIP[leg], TRIP[leg + 1]];
  const claw = withinReach(
    from[0] + (to[0] - from[0]) * ease,
    from[1] + (to[1] - from[1]) * ease,
  );
  const holding = t >= GRAB && t < RELEASE;
  const block = holding
    ? { x: claw.x, y: Math.min(claw.y, TABLE - 28) }
    : { x: t < GRAB ? 450 : 650, y: TABLE - 28 };
  return (
    <svg {...frame}>
      <rect x="-900" y="640" width="2600" height="260" fill="#b9ddd3" />
      <g stroke="#8fa5a8" strokeWidth="7">
        <rect x="54" y="300" width="300" height="180" rx="8" fill="#f4f8f4" />
      </g>
      <g fill="none" stroke="#0f766e" strokeWidth="5" strokeLinecap="round">
        <path d="M96 440L148 356L228 396" />
        <path d="M96 440H176" strokeDasharray="4 10" />
        <circle cx="96" cy="440" r="8" fill="#f4f8f4" />
        <circle cx="148" cy="356" r="8" fill="#f4f8f4" />
      </g>
      <g fontFamily="monospace" fontSize="20" fontWeight="700" fill="#174551">
        <text x="252" y="368">
          PWM D9
        </text>
        <text x="252" y="402">
          grip D11
        </text>
      </g>
      {[1, 0, 2].map((friend, i) => (
        <g
          key={friend}
          transform={`translate(${440 + i * 130} ${i === 1 ? 466 : 484})`}
        >
          <Student friend={friend} cheer={!!friend && t >= RELEASE} />
        </g>
      ))}
      <g transform="translate(-70 340) scale(.95)">
        <g stroke={INK} strokeWidth="4" strokeLinejoin="round">
          <rect x="-20" y={TABLE} width="1000" height="30" fill="#a8703f" />
          <rect
            x="-900"
            y={TABLE + 30}
            width="2700"
            height="300"
            fill="#8b5a30"
          />
          <rect
            x="606"
            y={TABLE - 7}
            width="88"
            height="10"
            rx="3"
            fill="#35b29c"
          />
        </g>
        <Block {...block} />
        <Arm {...claw} closed={holding} />
      </g>
    </svg>
  );
}

/** Year four: the three friends graduate. */
export function Caps() {
  return (
    <>
      <Campus className={styles.campus} />
      <svg {...frame}>
        {[1, 0, 2].map((friend, i) => (
          <g
            key={friend}
            transform={`translate(${205 + i * 195} 590) scale(1.1)`}
          >
            <Student friend={friend} graduate cheer />
            <g
              className={styles.cap}
              style={{ animationDelay: `${i * 0.22}s` }}
            >
              <Cap />
            </g>
          </g>
        ))}
      </svg>
    </>
  );
}

const SIGNS = [
  ["Robotics", 118, "#108c80"],
  ["Research", 306, "#42739d"],
  ["Industry", 494, "#c4632f"],
  ["Startup", 682, "#8a5a12"],
] as const;

/** After RUET: one student, four roads. */
export function Roads() {
  return (
    <svg {...frame}>
      <path
        d="M-900 470H0Q120 400 260 440T520 420T800 450H1700V900H-900Z"
        fill="#6fb3a6"
      />
      <path
        d="M-900 520H0Q200 480 400 500T800 510H1700V900H-900Z"
        fill="#a9d8c4"
      />
      {["#c9bd9b", "#e6dcc0"].map((color, i) => (
        <g
          key={color}
          fill="none"
          stroke={color}
          strokeWidth={i ? 44 : 54}
          strokeLinecap="round"
        >
          <path d="M400 930V800" />
          {SIGNS.map(([name, x]) => (
            <path key={name} d={`M400 800C400 690 ${x} 720 ${x} 560`} />
          ))}
        </g>
      ))}
      {SIGNS.map(([name, x, color]) => (
        <g key={name} stroke={INK} strokeWidth="4" strokeLinejoin="round">
          <path d={`M${x} 470V566`} strokeWidth="10" />
          <rect
            x={x - 82}
            y="416"
            width="164"
            height="62"
            rx="8"
            fill={color}
          />
          <text
            x={x}
            y="456"
            textAnchor="middle"
            fontSize="28"
            fontWeight="650"
            fill="#fff"
            stroke="none"
          >
            {name}
          </text>
        </g>
      ))}
      <g transform="translate(400 600) scale(.95)">
        <g className={styles.walk}>
          <Student />
        </g>
      </g>
    </svg>
  );
}

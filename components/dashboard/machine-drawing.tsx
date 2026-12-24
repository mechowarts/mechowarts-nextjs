import type { ComponentType, ReactNode } from "react";

/** How finished each numbered part is, from 0 to 1. */
export type PartProgress = ReadonlyMap<number, number>;

/** One drawing for each semester level. Levels without one show no drawing. */
export const drawings: Record<
  string,
  ComponentType<{ progress: PartProgress }>
> = { "2-2": RobotArm };

/**
 * One part of a machine. It is a dashed outline until the first topic is
 * finished, then fills with brass from the bottom up.
 */
function Part({
  id,
  progress,
  top,
  bottom,
  children,
}: {
  id: string;
  progress: number;
  top: number;
  bottom: number;
  children: ReactNode;
}) {
  const height = (bottom - top) * progress;
  return (
    <>
      <g
        className={
          progress ? "fill-steel stroke-ink" : "fill-sheet stroke-dash"
        }
        strokeDasharray={progress ? undefined : "5 5"}
      >
        {children}
      </g>
      {progress > 0 && (
        <>
          <clipPath id={id}>
            <rect x="0" y={bottom - height} width="520" height={height} />
          </clipPath>
          <g className="fill-earned-soft stroke-ink" clipPath={`url(#${id})`}>
            {children}
          </g>
        </>
      )}
    </>
  );
}

const VIEW = { x: 30, y: 60, width: 470, height: 248 };

// Balloon centre, then the point on the part its line leads to.
const balloons = [
  { number: 1, x: 408, y: 160, to: [352, 173] },
  { number: 2, x: 66, y: 150, to: [112, 178] },
  { number: 3, x: 286, y: 290, to: [276, 250] },
  { number: 4, x: 142, y: 96, to: [176, 132] },
  { number: 5, x: 440, y: 96, to: [436, 152] },
];

/** 2-2: a robot arm, its controller and the path it follows. */
function RobotArm({ progress }: { progress: PartProgress }) {
  const part = (number: number) => progress.get(number) ?? 0;
  const shown = balloons.filter(({ number }) => progress.has(number));
  const path = "M352 210C380 120 452 128 462 238";
  return (
    // The parts list says the same in text, so this is only decoration.
    <div aria-hidden className="relative">
      <svg
        viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}
        className="block w-full"
        fill="none"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <g className="stroke-dash" strokeDasharray="5 5">
          <path d={path} />
          <path d="M340 262H500" />
        </g>
        {part(5) > 0 && (
          <path
            d={path}
            pathLength="100"
            strokeWidth="4"
            strokeLinecap="butt"
            strokeDasharray={`${part(5) * 100} 100`}
            className="stroke-earned"
          />
        )}
        <Part id="arm-frame" progress={part(4)} top={78} bottom={272}>
          <rect x="52" y="256" width="150" height="16" rx="2" />
          <path d="M92 256l12-46h46l12 46z" />
          <rect
            y="-14"
            width="132"
            height="28"
            rx="14"
            transform="translate(127 190) rotate(-47)"
          />
          <rect
            y="-11"
            width="130"
            height="22"
            rx="11"
            transform="translate(217 93) rotate(11)"
          />
        </Part>
        <g className="fill-sheet stroke-ink">
          <rect
            x="30"
            y="-5"
            width="72"
            height="10"
            rx="5"
            transform="translate(127 190) rotate(-47)"
          />
          <rect
            x="34"
            y="-4"
            width="62"
            height="8"
            rx="4"
            transform="translate(217 93) rotate(11)"
          />
        </g>
        <Part id="arm-motors" progress={part(2)} top={73} bottom={215}>
          <circle cx="127" cy="190" r="25" />
          <circle cx="217" cy="93" r="20" />
          <circle cx="345" cy="118" r="13" />
        </Part>
        <g className="fill-sheet stroke-ink">
          <circle cx="127" cy="190" r="9" />
          <circle cx="217" cy="93" r="7" />
        </g>
        <path d="M345 131v26" className="stroke-ink" />
        <Part id="arm-gripper" progress={part(1)} top={157} bottom={198}>
          <path d="M328 157h34v11h-34z" />
          <path d="M330 168h30v23l-7 6v-13h-16v13l-7-6z" />
        </Part>
        <path
          d="M232 238h-22c-14 0-10-26-32-30"
          className={part(3) ? "stroke-ink" : "stroke-dash"}
        />
        <Part id="arm-controller" progress={part(3)} top={196} bottom={256}>
          <rect x="232" y="196" width="82" height="60" rx="4" />
        </Part>
        <path
          d="M243 228h9l6-16 9 30 8-22 5 8h22"
          className={part(3) ? "stroke-ink" : "stroke-dash"}
        />
        {shown.map(({ number, x, y, to: [u, v] }) => (
          <g key={number} className="stroke-ink" strokeWidth="1">
            <path d={`M${x} ${y}L${u} ${v}`} />
            <circle cx={u} cy={v} r="2.5" className="fill-ink" />
          </g>
        ))}
      </svg>
      {/* HTML keeps the numbers readable when the drawing shrinks. */}
      {shown.map(({ number, x, y }) => (
        <span
          key={number}
          className="border-ink bg-sheet text-ink absolute grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border text-sm font-semibold tabular-nums"
          style={{
            left: ((x - VIEW.x) / VIEW.width) * 100 + "%",
            top: ((y - VIEW.y) / VIEW.height) * 100 + "%",
          }}
        >
          {number}
        </span>
      ))}
    </div>
  );
}

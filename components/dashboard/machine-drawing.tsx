import type { ComponentType, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** How finished each numbered part is, from 0 to 1. */
export type PartProgress = ReadonlyMap<number, number>;

type DrawingProps = {
  progress: PartProgress;
  /** The part to pick out. The others fade back. */
  active: number | null;
  /** Called with the part under the mouse. */
  onPoint: (number: number | null) => void;
};

/** One drawing for each semester level. Levels without one show no drawing. */
export const drawings: Record<string, ComponentType<DrawingProps>> = {
  "2-2": RobotArm,
};

const VIEW = { x: -26, y: 44, width: 562, height: 270 };

/**
 * One part of a machine. It is a dashed outline until the first topic or lab is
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
            <rect
              x={VIEW.x}
              y={bottom - height}
              width={VIEW.width}
              height={height}
            />
          </clipPath>
          <g className="fill-earned-soft stroke-ink" clipPath={`url(#${id})`}>
            {children}
          </g>
        </>
      )}
    </>
  );
}

// Balloon centre, then the point on the part its line leads to.
const balloons = [
  { number: 1, x: 406, y: 204, to: [358, 180] },
  { number: 2, x: 66, y: 150, to: [112, 178] },
  { number: 3, x: 286, y: 290, to: [276, 250] },
  { number: 4, x: 142, y: 96, to: [176, 132] },
  { number: 5, x: 398, y: 92, to: [410, 148] },
  { number: 6, x: 476, y: 70, to: [474, 104] },
  { number: 7, x: 206, y: 164, to: [246, 160] },
  { number: 8, x: 4, y: 152, to: [7, 212] },
  { number: 9, x: 408, y: 292, to: [448, 254] },
];

/**
 * 2-2: a robot arm, its controller and the path it follows. The sessionals are
 * what stands around it: the camera, the simulation, the drive and the block.
 */
function RobotArm({ progress, active, onPoint }: DrawingProps) {
  const part = (number: number) => progress.get(number) ?? 0;
  const shown = balloons.filter(({ number }) => progress.has(number));
  /** Marks everything that belongs to one part. */
  const of = (number: number) => ({
    "data-part": number,
    className: cn(
      "transition-opacity duration-200",
      active !== null && active !== number && "opacity-25",
    ),
  });
  const path = "M352 210C380 120 452 128 462 238";
  return (
    // The parts list says the same in text, so this is only decoration.
    <div
      aria-hidden
      className="relative"
      onPointerOver={({ target }) => {
        const part = (target as Element).closest<SVGElement>("[data-part]");
        onPoint(part ? Number(part.dataset.part) : null);
      }}
      onPointerLeave={() => onPoint(null)}
    >
      <svg
        viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}
        className="block w-full"
        fill="none"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M340 262H524" className="stroke-dash" strokeDasharray="5 5" />
        <g {...of(5)}>
          <g className="stroke-dash" strokeDasharray="5 5">
            <path d={path} />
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
        </g>
        <g {...of(4)}>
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
        </g>
        <g {...of(2)}>
          <Part id="arm-motors" progress={part(2)} top={73} bottom={215}>
            <circle cx="127" cy="190" r="25" />
            <circle cx="217" cy="93" r="20" />
            <circle cx="345" cy="118" r="13" />
          </Part>
          <g className="fill-sheet stroke-ink">
            <circle cx="127" cy="190" r="9" />
            <circle cx="217" cy="93" r="7" />
          </g>
        </g>
        <g {...of(1)}>
          <path d="M345 131v26" className="stroke-ink" />
          <Part id="arm-gripper" progress={part(1)} top={157} bottom={198}>
            <path d="M328 157h34v11h-34z" />
            <path d="M330 168h30v23l-7 6v-13h-16v13l-7-6z" />
          </Part>
        </g>
        <g {...of(3)}>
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
        </g>
        <g {...of(6)}>
          <Part id="arm-camera" progress={part(6)} top={98} bottom={262}>
            <path d="M508 262V112h-20v-8h28v158z" />
            <rect x="456" y="98" width="34" height="24" rx="3" />
            <path d="M465 122h16l4 9h-24z" />
          </Part>
        </g>
        <g {...of(7)}>
          <Part id="arm-twin" progress={part(7)} top={138} bottom={196}>
            <path d="M266 182h14l4 14h-22z" />
            <rect x="236" y="138" width="74" height="44" rx="4" />
          </Part>
          <path
            d="M246 174h16M254 174v-9l14-15 20 5v8M284 163h8"
            className={part(7) ? "stroke-ink" : "stroke-dash"}
          />
        </g>
        <g {...of(8)}>
          <path
            d="M38 236h12c14 0 8-46 52-46"
            className={part(8) ? "stroke-ink" : "stroke-dash"}
          />
          <Part id="arm-drive" progress={part(8)} top={204} bottom={272}>
            <rect x="-20" y="204" width="58" height="68" rx="4" />
          </Part>
          <path
            d="M-8 216v24M2 216v24M12 216v24M22 216v24M-8 256h12"
            className={part(8) ? "stroke-ink" : "stroke-dash"}
          />
        </g>
        <g {...of(9)}>
          <Part id="arm-workpiece" progress={part(9)} top={234} bottom={262}>
            <path d="M440 262v-20h12v-8h22v8h12v20z" />
          </Part>
          <circle
            cx="463"
            cy="250"
            r="5"
            className={part(9) ? "fill-sheet stroke-ink" : "stroke-dash"}
          />
        </g>
        {shown.map(({ number, x, y, to: [u, v] }) => (
          <g key={number} {...of(number)} stroke="var(--ink)" strokeWidth="1">
            <path d={`M${x} ${y}L${u} ${v}`} />
            <circle cx={u} cy={v} r="2.5" className="fill-ink" />
          </g>
        ))}
      </svg>
      {/* HTML keeps the numbers readable when the drawing shrinks. */}
      {shown.map(({ number, x, y }) => (
        <span
          key={number}
          data-part={number}
          className={cn(
            "border-ink absolute grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border text-sm font-semibold tabular-nums transition-colors duration-200",
            active === number ? "bg-ink text-sheet" : "bg-sheet text-ink",
          )}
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

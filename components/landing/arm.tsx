const SHOULDER = { x: 240, y: 350 };
const LINK = 230;
// The claw always hangs straight down from the wrist.
const CLAW = 66;
export const TABLE = 430;
export const VIEW = { width: 900, height: 520 };

// Keep the claw tip above the table and within reach of both links.
export function withinReach(x: number, y: number) {
  const tipX = Math.max(340, Math.min(690, x));
  const tipY = Math.max(110, Math.min(404, y));
  const dx = tipX - SHOULDER.x;
  const dy = tipY - CLAW - SHOULDER.y;
  const scale = Math.min(1, (LINK * 2 - 4) / Math.hypot(dx, dy));
  return {
    x: SHOULDER.x + dx * scale,
    y: SHOULDER.y + dy * scale + CLAW,
  };
}

// Two equal links, solved with the elbow held high.
export function elbowFor(x: number, y: number) {
  const dx = x - SHOULDER.x;
  const dy = y - CLAW - SHOULDER.y;
  const reach = Math.hypot(dx, dy);
  const bend = Math.sqrt(Math.max(0, LINK * LINK - (reach * reach) / 4));
  return {
    x: SHOULDER.x + dx / 2 + (dy / reach) * bend,
    y: SHOULDER.y + dy / 2 - (dx / reach) * bend,
  };
}

export function Block({ x, y }: { x: number; y: number }) {
  return (
    <g
      transform={`translate(${x} ${y})`}
      stroke="#122e3b"
      strokeWidth="3"
      strokeLinejoin="round"
    >
      <rect x="-28" y="-28" width="56" height="56" rx="5" fill="#e07a45" />
      <path d="M-14 0H14M0-14V14" stroke="#fff0dc" strokeWidth="6" />
    </g>
  );
}

export default function Arm({
  x,
  y,
  closed,
  camera = false,
}: {
  x: number;
  y: number;
  closed: boolean;
  camera?: boolean;
}) {
  const elbow = elbowFor(x, y);
  const wrist = y - CLAW;
  const grip = closed ? 31 : 42;
  const links = [
    `M${SHOULDER.x} ${SHOULDER.y}L${elbow.x} ${elbow.y}`,
    `M${elbow.x} ${elbow.y}L${x} ${wrist}`,
  ];
  return (
    <g stroke="#122e3b" strokeLinecap="round" strokeLinejoin="round">
      <path
        d={`M186 ${TABLE}L206 372H274L294 ${TABLE}Z`}
        fill="#26505a"
        strokeWidth="4"
      />
      {links.map((d, i) => (
        <g key={i}>
          <path d={d} strokeWidth={i ? 34 : 42} />
          <path d={d} stroke="#f1b556" strokeWidth={i ? 26 : 34} />
        </g>
      ))}
      <path d={`M${x} ${wrist}v18`} strokeWidth="22" />
      <path
        d={`M${x - grip} ${y + 14}V${y - 26}L${x - 14} ${wrist + 20}H${x + 14}L${x + grip} ${y - 26}V${y + 14}`}
        fill="none"
        strokeWidth="15"
      />
      <path
        d={`M${x - grip} ${y + 14}V${y - 26}L${x - 14} ${wrist + 20}H${x + 14}L${x + grip} ${y - 26}V${y + 14}`}
        fill="none"
        stroke="#d5ece8"
        strokeWidth="8"
      />
      {[SHOULDER, elbow, { x, y: wrist }].map((joint, i) => (
        <circle
          key={i}
          cx={joint.x}
          cy={joint.y}
          r={24 - i * 4}
          fill="#60daca"
          strokeWidth="5"
        />
      ))}
      {camera && (
        <g transform={`translate(${x + 24} ${wrist - 6})`} strokeWidth="4">
          <rect x="0" y="-16" width="38" height="32" rx="6" fill="#26505a" />
          <circle cx="19" cy="0" r="9" fill="#7de3d4" />
        </g>
      )}
    </g>
  );
}

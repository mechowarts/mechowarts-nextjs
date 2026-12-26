import {
  dot,
  line,
  path,
  text,
  type Draw,
  type Look,
} from "@/lib/lessons/draw";

/** What several lessons of this course draw: metal that is cut, sand, melt. */
export type Point = [number, number];
type Ring = Point[];

const round = (value: number) => Math.round(value * 10) / 10;

export const rect = (x: number, y: number, w: number, h: number): Ring => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];

/** A round hole or grain, as a ring. */
export const oval = (x: number, y: number, a: number, b = a): Ring =>
  Array.from({ length: 20 }, (_, i): Point => [
    round(x + a * Math.cos((i * Math.PI) / 10)),
    round(y + b * Math.sin((i * Math.PI) / 10)),
  ]);

/** The corners of a closed shape. A ring inside another one is a hole. */
const around = (rings: Ring[]) =>
  rings
    .map((ring) => `M${ring.map((point) => point.join(" ")).join("L")}z`)
    .join("");

/** Every second gap between the crossings lies inside the rings. */
function inside(rings: Ring[], side: (point: Point) => [number, number]) {
  return (level: number) => {
    const found: number[] = [];
    for (const ring of rings)
      ring.forEach((point, i) => {
        const [a, along] = side(point);
        const [b, on] = side(ring[(i + 1) % ring.length]);
        if (a <= level !== b <= level)
          found.push(along + ((level - a) / (b - a)) * (on - along));
      });
    return found.sort((a, b) => a - b);
  };
}

/** Thin slanted lines, the sign for a part that is cut through. */
export function hatch(
  rings: Ring[],
  { gap = 20, back, ...look }: Look & { gap?: number; back?: boolean } = {},
): Draw {
  const turn = back ? -1 : 1;
  const cross = inside(rings, ([x, y]) => [x + turn * y, x - turn * y]);
  const levels = rings.flat().map(([x, y]) => x + turn * y);
  let d = "";
  for (
    let level = Math.min(...levels) + gap / 2;
    level < Math.max(...levels);
    level += gap
  ) {
    const ends = cross(level);
    for (let i = 0; i + 1 < ends.length; i += 2)
      d += `M${round((level + ends[i]) / 2)} ${round((turn * (level - ends[i])) / 2)}L${round((level + ends[i + 1]) / 2)} ${round((turn * (level - ends[i + 1])) / 2)}`;
  }
  return d ? path(d, { tone: "soft", ...look }) : [];
}

export const edge = (rings: Ring[], look?: Look) => path(around(rings), look);

/** A solid part that is cut through. */
export const cut = (
  rings: Ring[],
  { gap, back, ...look }: Look & { gap?: number; back?: boolean } = {},
): Draw => [
  hatch(rings, { gap, back, part: look.part, only: look.only }),
  edge(rings, look),
];

/** Grains of sand. */
export function sand(
  rings: Ring[],
  { gap = 17, ...look }: Look & { gap?: number } = {},
): Draw {
  const cross = inside(rings, ([x, y]) => [y, x]);
  const ys = rings.flat().map(([, y]) => y);
  let d = "";
  let row = 0;
  for (let y = Math.min(...ys) + gap / 2; y < Math.max(...ys); y += gap) {
    row++;
    const ends = cross(y);
    for (let i = 0; i + 1 < ends.length; i += 2) {
      const first = ends[i] + 5 + ((row * 7) % gap) / 2;
      for (let x = first, k = 0; x < ends[i + 1] - 6; x += gap, k++)
        d += `M${round(x + ((k * 5 + row * 3) % 7) - 3)} ${round(y + ((k * 3 + row) % 5) - 2)}h3.5`;
    }
  }
  return d ? path(d, look) : [];
}

/** Liquid metal, or whatever the lesson is about. */
export const melt = (ring: Ring, look: Look = {}) =>
  path(around([ring]), { tone: "action", ...look, fill: true });

/** A word with a thin line to what it names. */
export const tag = (
  x: number,
  y: number,
  words: string,
  [x1, y1, x2, y2]: [number, number, number, number],
  look: Look & { at?: "start" | "middle" | "end" } = {},
): Draw => [
  text(x, y, words, look),
  line(x1, y1, x2, y2, { part: look.part, only: look.only }),
  dot(x2, y2, { part: look.part, only: look.only }),
];

/** A liquid: its level, and short lines below it. */
export function liquid(
  x: number,
  y: number,
  w: number,
  h: number,
  look: Look = {},
): Draw {
  let d = `M${x} ${y}h${w}`;
  for (let row = 1; row * 22 < h; row++)
    for (let at = x + 12 + (row % 2) * 18; at + 16 < x + w; at += 36)
      d += `M${round(at)} ${y + row * 22}h16`;
  return path(d, look);
}

/** An arrow that goes around, from one angle to another, in degrees. */
export function turn(
  x: number,
  y: number,
  r: number,
  from: number,
  to: number,
  look?: Look,
): Draw {
  const at = (angle: number, far = r): Point => [
    round(x + far * Math.cos((angle * Math.PI) / 180)),
    round(y + far * Math.sin((angle * Math.PI) / 180)),
  ];
  const way = to > from ? 1 : -1;
  const back = to - way * (800 / r);
  const end = at(to);
  return path(
    `M${at(from).join(" ")}A${r} ${r} 0 ${Math.abs(to - from) > 180 ? 1 : 0} ${way > 0 ? 1 : 0} ${end.join(" ")}M${at(back, r - 9).join(" ")}L${end.join(" ")}L${at(back, r + 9).join(" ")}`,
    look,
  );
}

/** A flame that burns to the right from a nozzle at (x, y). */
export const flame = (
  x: number,
  y: number,
  part: string,
  { cone, feather = 0, all }: { cone: number; feather?: number; all: number },
): Draw => [
  path(
    `M${x - 95} ${y - 15}H${x - 25}L${x} ${y - 9}V${y + 9}L${x - 25} ${y + 15}H${x - 95}`,
    { part },
  ),
  path(
    `M${x + 4} ${y - 9}C${x + all * 0.3} ${y - 44} ${x + all * 0.7} ${y - 26} ${x + all} ${y}C${x + all * 0.7} ${y + 26} ${x + all * 0.3} ${y + 44} ${x + 4} ${y + 9}`,
    { part },
  ),
  feather
    ? path(
        `M${x + 4} ${y - 9}L${x + feather * 0.5} ${y - 20}L${x + feather} ${y}L${x + feather * 0.5} ${y + 20}L${x + 4} ${y + 9}`,
        { part: `${part} feather`, tone: "action" },
      )
    : [],
  path(
    `M${x + 4} ${y - 8}Q${x + cone * 0.8} ${y - 9} ${x + cone} ${y}Q${x + cone * 0.8} ${y + 9} ${x + 4} ${y + 8}z`,
    { part: `${part} cone`, tone: "action", fill: true },
  ),
];

/**
 * A tool that cuts to the left, its tip at (x, y). `rake` and `shear` are
 * angles in degrees, `deep` is what it takes off. The parts are called
 * `${part}work`, `${part}tool`, `${part}chip` and `${part}shear`.
 */
export function cutting(
  [x, y]: Point,
  deep: number,
  rake: number,
  shear: number,
  {
    left,
    right,
    long = 160,
    part = "",
    below = 60,
  }: {
    left: number;
    right: number;
    long?: number;
    part?: string;
    below?: number;
  },
): Draw {
  const lean = (rake * Math.PI) / 180;
  const at = ([px, py]: Point, far: number): Point => [
    round(px + far * Math.sin(lean)),
    round(py - far * Math.cos(lean)),
  ];
  const tip: Point = [x, y];
  const root: Point = [
    round(x - deep / Math.tan((shear * Math.PI) / 180)),
    y - deep,
  ];
  const top = at(tip, long + 30);
  const slips = Array.from({ length: Math.floor(long / 24) }, (_, i) => {
    const k = (i + 1) * 24;
    return `M${at(root, k).join(" ")}L${at(tip, k).join(" ")}`;
  }).join("");
  return [
    hatch(
      [
        [
          [left, root[1]],
          root,
          tip,
          [right, y],
          [right, y + below],
          [left, y + below],
        ],
      ],
      { part: `${part}work` },
    ),
    path(`M${left} ${root[1]}H${root[0]}M${x} ${y}H${right}`, {
      part: `${part}work`,
    }),
    path(
      `M${root.join(" ")}L${at(root, long).join(" ")}L${at(tip, long).join(" ")}L${tip.join(" ")}`,
      { part: `${part}chip` },
    ),
    slips ? path(slips, { part: `${part}chip`, tone: "soft" }) : [],
    path(
      `M${right - 20} ${top[1]}H${top[0]}L${tip.join(" ")}L${right - 20} ${round(y - (right - 20 - x) * Math.tan((9 * Math.PI) / 180))}`,
      { part: `${part}tool` },
    ),
    path(`M${tip.join(" ")}L${root.join(" ")}`, {
      part: `${part}shear`,
      tone: "action",
    }),
  ];
}

/**
 * Crank and slotted lever of a shaper. The gear turns to the left, `crank` is
 * the distance of the pin from its centre, and `angle` its way from the top.
 */
export function quickReturn(crank: number, angle: number, ends = false): Draw {
  const [ox, oy, foot, long, link] = [340, 210, 160, 256, 150];
  const lean = (at: number) => {
    const a = (at * Math.PI) / 180;
    return Math.atan2(crank * Math.sin(a), foot + crank * Math.cos(a));
  };
  const top = (by: number): Point => [
    round(ox - long * Math.sin(by)),
    round(oy + foot - long * Math.cos(by)),
  ];
  const by = lean(angle);
  const end = top(by);
  const pin: Point = [
    round(ox - crank * Math.sin((angle * Math.PI) / 180)),
    round(oy - crank * Math.cos((angle * Math.PI) / 180)),
  ];
  const ram = round(end[0] - Math.sqrt(link ** 2 - (end[1] - 40) ** 2));
  const most = Math.asin(crank / foot);
  const [u, v] = [Math.cos(by) * 8, Math.sin(by) * 8];
  const slot = (way: number) =>
    `M${round(ox + way * u)} ${round(oy + foot - way * v - 20)}L${round(end[0] + way * u)} ${round(end[1] - way * v)}`;
  return [
    path(
      `M${ox - 125} ${oy}A125 125 0 1 1 ${ox + 125} ${oy}A125 125 0 1 1 ${ox - 125} ${oy}`,
      { part: "gear", tone: "soft" },
    ),
    path(
      `M${ox - crank} ${oy}A${crank} ${crank} 0 1 1 ${ox + crank} ${oy}A${crank} ${crank} 0 1 1 ${ox - crank} ${oy}`,
      { part: "gear", dashed: true },
    ),
    dot(ox, oy, { part: "gear" }),
    ends
      ? [most, -most].map((way) => {
          const [ex, ey] = top(way);
          return line(ox, oy + foot, ex, ey, { part: "ends", dashed: true });
        })
      : [],
    path(`${slot(1)}${slot(-1)}`, { part: "lever" }),
    path(
      `M${ox - 14} ${oy + foot + 20}L${ox} ${oy + foot}L${ox + 14} ${oy + foot + 20}M${ox - 26} ${oy + foot + 20}H${ox + 26}`,
      { part: "pivot" },
    ),
    dot(ox, oy + foot, { part: "pivot" }),
    line(ox, oy, pin[0], pin[1], { part: "pin", tone: "action" }),
    path(`M${pin[0] - 9} ${pin[1] - 9}h18v18h-18z`, {
      part: "pin",
      tone: "action",
      fill: true,
    }),
    line(end[0], end[1], ram, 40, { part: "ram" }),
    path(`M${ram - 60} 22H${ram + 170}V52H${ram - 60}z`, { part: "ram" }),
    path(`M${ram - 60} 26H${ram - 78}V78L${ram - 70} 92L${ram - 60} 78`, {
      part: "ram",
      tone: "action",
    }),
  ];
}
